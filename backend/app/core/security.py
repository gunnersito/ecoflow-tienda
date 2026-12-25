"""
Firma y comprobación de la sesión del administrador (JWT).
"""
from datetime import datetime, timedelta, timezone

import jwt

from app.core.config import ALGORITHM, SECRET_KEY, ACCESS_TOKEN_EXPIRE_MINUTES


def crear_token(username: str) -> str:
    """Token firmado que identifica al admin durante unos días."""
    caducidad = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": username, "exp": caducidad}, SECRET_KEY, algorithm=ALGORITHM)


def leer_token(token: str) -> str | None:
    """Devuelve el usuario del token, o None si no es válido o ha caducado."""
    try:
        datos = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        return None
    usuario = datos.get("sub")
    return usuario if isinstance(usuario, str) else None


def caducidad_segundos() -> int:
    return ACCESS_TOKEN_EXPIRE_MINUTES * 60
