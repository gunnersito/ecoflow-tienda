"""
Modelos de entrada y salida de la API.
"""
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

ESTADOS_PEDIDO = ["pendiente", "pagado", "enviado", "entregado", "cancelado"]
EstadoPedido = Literal["pendiente", "pagado", "enviado", "entregado", "cancelado"]


# ============================================================
# PRODUCTOS
# ============================================================
class ProductoEntrada(BaseModel):
    slug: str = Field(
        min_length=2,
        max_length=120,
        pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$",
        description="Identificador para la URL, en minúsculas y con guiones (delta-2).",
    )
    nombre: str = Field(min_length=2, max_length=160)
    descripcion: str = Field(default="", max_length=4000)
    categoria: str = Field(default="General", max_length=80)
    precio_cents: int = Field(ge=0, le=100_000_000, description="Precio en céntimos (USD), impuestos incluidos.")
    precio_anterior_cents: int | None = Field(default=None, ge=0, le=100_000_000)
    stock: int = Field(default=0, ge=0, le=1_000_000)
    imagen: str = Field(default="", max_length=500)
    activo: bool = True


class ProductoSalida(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    nombre: str
    descripcion: str
    categoria: str
    precio_cents: int
    precio_anterior_cents: int | None
    stock: int
    imagen: str
    activo: bool


# ============================================================
# PEDIDOS Y PAGO
# ============================================================
class LineaCheckout(BaseModel):
    producto_id: int
    cantidad: int = Field(ge=1, le=50)


class CheckoutEntrada(BaseModel):
    items: list[LineaCheckout] = Field(min_length=1, max_length=50)


class CheckoutSalida(BaseModel):
    url: str
    session_id: str


class ConfirmarEntrada(BaseModel):
    session_id: str = Field(min_length=5, max_length=255)


class LineaPedidoSalida(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    producto_id: int | None
    nombre: str
    precio_cents: int
    cantidad: int


class PedidoSalida(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    estado: str
    cliente_email: str | None
    cliente_nombre: str | None
    subtotal_cents: int
    envio_cents: int
    total_cents: int
    moneda: str
    creado_en: datetime
    pagado_en: datetime | None
    lineas: list[LineaPedidoSalida]


class PedidoEstadoEntrada(BaseModel):
    estado: EstadoPedido


# ============================================================
# AUTENTICACIÓN
# ============================================================
class LoginEntrada(BaseModel):
    username: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=1, max_length=200)


class SesionSalida(BaseModel):
    username: str
