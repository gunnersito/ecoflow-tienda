"""
Llamadas a Stripe: creación y consulta de la sesión de pago y verificación
del webhook.
"""
import stripe

from app.core.config import MONEDA, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET


def configurado() -> bool:
    """True si hay clave de Stripe para hablar con la pasarela."""
    return bool(STRIPE_SECRET_KEY)


def _cliente() -> "stripe.StripeClient":
    return stripe.StripeClient(STRIPE_SECRET_KEY)


def crear_sesion_checkout(
    *,
    pedido_id: int,
    lineas: list[tuple[str, int, int]],
    envio_cents: int,
    url_exito: str,
    url_cancel: str,
):
    """
    Crea una sesión de pago en Stripe Checkout y la devuelve.

    `lineas` son (nombre, precio en céntimos, cantidad). Los precios salen de la
    base de datos, nunca del navegador.
    """
    line_items = [
        {
            "quantity": cantidad,
            "price_data": {
                "currency": MONEDA,
                "unit_amount": precio_cents,
                "product_data": {"name": nombre},
            },
        }
        for nombre, precio_cents, cantidad in lineas
    ]

    # El envío va como una línea más con su propio precio.
    if envio_cents > 0:
        line_items.append(
            {
                "quantity": 1,
                "price_data": {
                    "currency": MONEDA,
                    "unit_amount": envio_cents,
                    "product_data": {"name": "Gastos de envío"},
                },
            }
        )

    return _cliente().checkout.sessions.create(
        {
            "mode": "payment",
            "line_items": line_items,
            "success_url": url_exito,
            "cancel_url": url_cancel,
            "client_reference_id": str(pedido_id),
            "metadata": {"pedido_id": str(pedido_id)},
            "shipping_address_collection": {"allowed_countries": ["ES"]},
            "phone_number_collection": {"enabled": True},
            "billing_address_collection": "auto",
        }
    )


def recuperar_sesion(session_id: str):
    """Lee una sesión de pago de Stripe por su identificador."""
    return _cliente().checkout.sessions.retrieve(session_id)


def verificar_webhook(payload: bytes, firma: str):
    """
    Comprueba la firma del webhook y devuelve el evento.

    Lanza una excepción si la firma no es válida.
    """
    return stripe.Webhook.construct_event(payload, firma, STRIPE_WEBHOOK_SECRET)
