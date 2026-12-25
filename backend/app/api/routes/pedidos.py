"""
Pedidos: creación del pago con Stripe, confirmación, webhook y gestión desde
el panel de administración.
"""
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.api.deps import requiere_admin
from app.core.config import (
    ENVIO_CENTS,
    ENVIO_GRATIS_DESDE_CENTS,
    FRONTEND_URL,
    MONEDA,
    STRIPE_WEBHOOK_SECRET,
)
from app.core.database import get_db
from app.models import LineaPedido, Pedido, Producto
from app.schemas import (
    CheckoutEntrada,
    CheckoutSalida,
    ConfirmarEntrada,
    PedidoEstadoEntrada,
    PedidoSalida,
)
from app.services import stripe_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])


def _pedido_por_sesion(db: Session, session_id: str) -> Pedido | None:
    return (
        db.query(Pedido)
        .filter(Pedido.stripe_session_id == session_id)
        .first()
    )


def _marcar_pagado(db: Session, sesion) -> Pedido | None:
    """
    Pasa el pedido a 'pagado' y descuenta el stock. Es idempotente: si el
    webhook y la página de gracias lo llaman a la vez, solo aplica una vez.
    """
    session_id = sesion.get("id")
    if not session_id:
        return None

    pedido = _pedido_por_sesion(db, session_id)
    if pedido is None:
        logger.warning("Pago recibido de una sesión sin pedido: %s", session_id)
        return None

    if pedido.estado != "pendiente":
        return pedido

    for linea in pedido.lineas:
        if linea.producto_id is not None:
            producto = db.get(Producto, linea.producto_id)
            if producto is not None:
                producto.stock = max(0, producto.stock - linea.cantidad)

    detalles = sesion.get("customer_details") or {}
    pedido.cliente_email = detalles.get("email") or pedido.cliente_email
    pedido.cliente_nombre = detalles.get("name") or pedido.cliente_nombre
    pedido.estado = "pagado"
    pedido.pagado_en = datetime.now(timezone.utc)
    db.commit()
    db.refresh(pedido)
    return pedido


@router.post("/checkout", response_model=CheckoutSalida)
def crear_checkout(datos: CheckoutEntrada, db: Session = Depends(get_db)):
    """Valida el carrito, guarda el pedido y devuelve la URL de pago de Stripe."""
    if not stripe_service.configurado():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "El pago con tarjeta todavía no está configurado. "
                "Falta la clave STRIPE_SECRET_KEY en el servidor."
            ),
        )

    # Si el mismo producto llega repetido, se suma en una sola línea.
    cantidades: dict[int, int] = {}
    for linea in datos.items:
        cantidades[linea.producto_id] = cantidades.get(linea.producto_id, 0) + linea.cantidad

    productos = db.query(Producto).filter(Producto.id.in_(list(cantidades))).all()
    por_id = {producto.id: producto for producto in productos}

    for producto_id, cantidad in cantidades.items():
        producto = por_id.get(producto_id)
        if producto is None or not producto.activo:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uno de los productos del carrito ya no está disponible.",
            )
        if producto.stock < cantidad:
            if producto.stock == 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"{producto.nombre} está agotado. Quítalo del carrito para seguir.",
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Solo quedan {producto.stock} unidades de {producto.nombre}. "
                    "Ajusta la cantidad en el carrito."
                ),
            )

    lineas = [
        (por_id[producto_id].nombre, por_id[producto_id].precio_cents, cantidad)
        for producto_id, cantidad in cantidades.items()
    ]
    subtotal = sum(precio * cantidad for _, precio, cantidad in lineas)
    envio = 0 if subtotal >= ENVIO_GRATIS_DESDE_CENTS else ENVIO_CENTS
    total = subtotal + envio

    pedido = Pedido(
        estado="pendiente",
        subtotal_cents=subtotal,
        envio_cents=envio,
        total_cents=total,
        moneda=MONEDA,
    )
    for producto_id, cantidad in cantidades.items():
        producto = por_id[producto_id]
        pedido.lineas.append(
            LineaPedido(
                producto_id=producto.id,
                nombre=producto.nombre,
                precio_cents=producto.precio_cents,
                cantidad=cantidad,
            )
        )
    db.add(pedido)
    db.commit()
    db.refresh(pedido)

    try:
        sesion = stripe_service.crear_sesion_checkout(
            pedido_id=pedido.id,
            lineas=lineas,
            envio_cents=envio,
            url_exito=f"{FRONTEND_URL}/gracias?session_id={{CHECKOUT_SESSION_ID}}",
            url_cancel=f"{FRONTEND_URL}/carrito",
        )
    except Exception:
        logger.exception("No se ha podido crear la sesión de pago de Stripe")
        # Sin sesión de pago el pedido no sirve: se borra para no ensuciar la lista.
        db.delete(pedido)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=(
                "No se ha podido conectar con la pasarela de pago. "
                "Inténtalo de nuevo en unos minutos."
            ),
        )

    pedido.stripe_session_id = sesion.id
    db.commit()
    return CheckoutSalida(url=sesion.url, session_id=sesion.id)


@router.post("/confirmar", response_model=PedidoSalida)
def confirmar_pedido(datos: ConfirmarEntrada, db: Session = Depends(get_db)):
    """
    La página de gracias la llama al volver de Stripe. Pregunta a Stripe si el
    pago está hecho y, si lo está, marca el pedido como pagado aunque el
    webhook no haya llegado todavía.
    """
    if not stripe_service.configurado():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="El pago con tarjeta todavía no está configurado.",
        )

    try:
        sesion = stripe_service.recuperar_sesion(datos.session_id)
    except Exception:
        logger.exception("No se ha podido leer la sesión de Stripe %s", datos.session_id)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se ha encontrado la sesión de pago.",
        )

    if sesion.get("payment_status") == "paid" or sesion.get("status") == "complete":
        pedido = _marcar_pagado(db, sesion)
    else:
        pedido = _pedido_por_sesion(db, datos.session_id)

    if pedido is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No hay ningún pedido con esa sesión de pago.",
        )
    return pedido


@router.get("/sesion/{session_id}", response_model=PedidoSalida)
def obtener_pedido_por_sesion(session_id: str, db: Session = Depends(get_db)):
    """Resumen del pedido para la página de gracias (se busca por la sesión de pago)."""
    pedido = _pedido_por_sesion(db, session_id)
    if pedido is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No hay ningún pedido con esa sesión de pago.",
        )
    return pedido


@router.post("/webhook")
async def webhook_stripe(
    request: Request,
    stripe_signature: str = Header(default="", alias="stripe-signature"),
    db: Session = Depends(get_db),
):
    """
    Avisos de Stripe. Se llama desde fuera del navegador, así que no usa la
    sesión del admin: la autenticidad se comprueba con la firma del webhook.
    """
    if not STRIPE_WEBHOOK_SECRET or not stripe_service.configurado():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="El webhook no está configurado (falta STRIPE_WEBHOOK_SECRET).",
        )

    payload = await request.body()
    try:
        evento = stripe_service.verificar_webhook(payload, stripe_signature)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La firma del webhook no es válida.",
        )

    tipo = evento.get("type")
    sesion = (evento.get("data") or {}).get("object") or {}

    if tipo == "checkout.session.completed":
        if sesion.get("payment_status") == "paid":
            _marcar_pagado(db, sesion)
    elif tipo == "checkout.session.async_payment_succeeded":
        _marcar_pagado(db, sesion)
    elif tipo in ("checkout.session.expired", "checkout.session.async_payment_failed"):
        pedido = _pedido_por_sesion(db, sesion.get("id") or "")
        if pedido is not None and pedido.estado == "pendiente":
            pedido.estado = "cancelado"
            db.commit()

    return {"received": True}


# ============================================================
# ADMINISTRACIÓN DE PEDIDOS
# ============================================================
@router.get(
    "",
    response_model=list[PedidoSalida],
    dependencies=[Depends(requiere_admin)],
    tags=["Administración"],
)
def listar_pedidos(db: Session = Depends(get_db)):
    """Todos los pedidos, del más reciente al más antiguo."""
    return db.query(Pedido).order_by(Pedido.id.desc()).all()


@router.patch(
    "/{pedido_id}",
    response_model=PedidoSalida,
    dependencies=[Depends(requiere_admin)],
    tags=["Administración"],
)
def cambiar_estado_pedido(
    pedido_id: int, datos: PedidoEstadoEntrada, db: Session = Depends(get_db)
):
    """Cambia el estado de un pedido a mano (por ejemplo, a 'enviado')."""
    pedido = db.get(Pedido, pedido_id)
    if pedido is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El pedido no existe.",
        )

    if datos.estado == "pagado" and pedido.estado == "pendiente":
        # Marcar como pagado a mano no descuenta stock: el pago lo confirma
        # Stripe. Solo se corrige el estado.
        pedido.pagado_en = pedido.pagado_en or datetime.now(timezone.utc)

    pedido.estado = datos.estado
    db.commit()
    db.refresh(pedido)
    return pedido
