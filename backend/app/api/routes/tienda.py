"""
Configuración pública de la tienda que necesita el frontend (gastos de envío).
"""
from fastapi import APIRouter

from app.core.config import ENVIO_CENTS, ENVIO_GRATIS_DESDE_CENTS, MONEDA

router = APIRouter(prefix="/tienda", tags=["Tienda"])


@router.get("/config")
def config_tienda():
    return {
        "moneda": MONEDA,
        "envio_cents": ENVIO_CENTS,
        "envio_gratis_desde_cents": ENVIO_GRATIS_DESDE_CENTS,
    }
