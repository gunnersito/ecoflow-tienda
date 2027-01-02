"""
Configuración global de la tienda.

Todo se puede cambiar con variables de entorno o con backend/.env.
Los precios se guardan y se calculan en céntimos para no tener errores de
redondeo.
"""
import logging
import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent  # backend/

# Se carga antes de leer las variables. Las variables reales del entorno
# (Render, Docker...) mandan: load_dotenv no las sobrescribe.
load_dotenv(BASE_DIR / ".env")

logger = logging.getLogger(__name__)

# ============================================================
# BASE DE DATOS
# ============================================================
# En local se usa SQLite (backend/tienda.db) sin configurar nada.
# En producción se define DATABASE_URL con la cadena de PostgreSQL.
DATABASE_URL = (os.getenv("DATABASE_URL") or "").strip() or f"sqlite:///{BASE_DIR / 'tienda.db'}"
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)
# SQLAlchemy 2.1 usa psycopg (v3) por defecto para "postgresql://".
# El proyecto instala psycopg2, así que se indica el driver explícitamente.
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)

# ============================================================
# SEGURIDAD Y SESIÓN DEL ADMIN
# ============================================================
SECRET_KEY = (os.getenv("SECRET_KEY") or "").strip()
if not SECRET_KEY:
    # Clave fija solo para desarrollo: las sesiones se pierden al cambiar de
    # clave, así que en producción hay que definir SECRET_KEY.
    SECRET_KEY = "clave-solo-para-desarrollo-cambiala-en-produccion-0123456789"
    logger.warning(
        "SECRET_KEY no está definida: se usa la clave de desarrollo. "
        "Define SECRET_KEY en producción."
    )

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 días de sesión

ADMIN_USERNAME = (os.getenv("ADMIN_USERNAME") or "admin").strip()
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD") or "admin"

# ============================================================
# CORS
# ============================================================
CORS_ORIGINS_DEFAULT = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

_cors_entorno = os.getenv("CORS_ORIGINS", "")
_cors_desde_entorno = [
    origen.strip().rstrip("/") for origen in _cors_entorno.split(",") if origen.strip()
]
if "*" in _cors_desde_entorno:
    raise RuntimeError(
        "CORS_ORIGINS no admite '*'. Escribe los orígenes completos separados por "
        "comas (por ejemplo https://tu-tienda.vercel.app)."
    )
CORS_ORIGINS = _cors_desde_entorno or CORS_ORIGINS_DEFAULT

# ============================================================
# TIENDA
# ============================================================
# URL pública del frontend: se usa para los enlaces de vuelta de Stripe.
FRONTEND_URL = (os.getenv("FRONTEND_URL") or "http://localhost:3000").rstrip("/")
MONEDA = "eur"
PAISES_ENVIO = ["ES"]

# Envío en céntimos: 4,90 € de gastos y gratis a partir de 499 €.
ENVIO_CENTS = int(os.getenv("ENVIO_CENTS") or 490)
ENVIO_GRATIS_DESDE_CENTS = int(os.getenv("ENVIO_GRATIS_DESDE_CENTS") or 49900)

# ============================================================
# PAGOS (STRIPE)
# ============================================================
STRIPE_SECRET_KEY = (os.getenv("STRIPE_SECRET_KEY") or "").strip()
STRIPE_WEBHOOK_SECRET = (os.getenv("STRIPE_WEBHOOK_SECRET") or "").strip()
