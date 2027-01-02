"""
Tablas de la tienda: productos, pedidos y líneas de pedido.
"""
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def _ahora() -> datetime:
    return datetime.now(timezone.utc)


class Producto(Base):
    __tablename__ = "productos"

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    nombre: Mapped[str] = mapped_column(String(160))
    descripcion: Mapped[str] = mapped_column(Text, default="")
    categoria: Mapped[str] = mapped_column(String(80), default="General")
    # Precios en céntimos de dólar (USD), con impuestos incluidos.
    precio_cents: Mapped[int] = mapped_column(Integer)
    # Precio anterior (tachado). Vacío si el producto no está de oferta.
    precio_anterior_cents: Mapped[int | None] = mapped_column(Integer, nullable=True, default=None)
    stock: Mapped[int] = mapped_column(Integer, default=0)
    # URL o ruta de la imagen (por ejemplo /productos/delta-2.svg).
    imagen: Mapped[str] = mapped_column(String(500), default="")
    activo: Mapped[bool] = mapped_column(Boolean, default=True)
    creado_en: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_ahora)


class Pedido(Base):
    __tablename__ = "pedidos"

    id: Mapped[int] = mapped_column(primary_key=True)
    # Identificador de la sesión de pago de Stripe. Vacío si el pedido se creó
    # pero la pasarela falló.
    stripe_session_id: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True, index=True)
    # pendiente -> pagado -> enviado -> entregado. También puede ser cancelado.
    estado: Mapped[str] = mapped_column(String(20), default="pendiente")
    cliente_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    cliente_nombre: Mapped[str | None] = mapped_column(String(255), nullable=True)
    subtotal_cents: Mapped[int] = mapped_column(Integer)
    envio_cents: Mapped[int] = mapped_column(Integer, default=0)
    total_cents: Mapped[int] = mapped_column(Integer)
    moneda: Mapped[str] = mapped_column(String(3), default="usd")
    creado_en: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_ahora)
    pagado_en: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    lineas: Mapped[list["LineaPedido"]] = relationship(
        back_populates="pedido", cascade="all, delete-orphan", order_by="LineaPedido.id"
    )


class LineaPedido(Base):
    __tablename__ = "lineas_pedido"

    id: Mapped[int] = mapped_column(primary_key=True)
    pedido_id: Mapped[int] = mapped_column(ForeignKey("pedidos.id", ondelete="CASCADE"), index=True)
    # El producto puede borrarse después: la línea guarda su nombre y su precio
    # del momento de la compra.
    producto_id: Mapped[int | None] = mapped_column(
        ForeignKey("productos.id", ondelete="SET NULL"), nullable=True
    )
    nombre: Mapped[str] = mapped_column(String(160))
    precio_cents: Mapped[int] = mapped_column(Integer)
    cantidad: Mapped[int] = mapped_column(Integer)

    pedido: Mapped[Pedido] = relationship(back_populates="lineas")
