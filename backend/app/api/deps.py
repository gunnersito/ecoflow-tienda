"""
Dependencias compartidas por las rutas (sesión del admin).
"""
from fastapi import HTTPException, Request, status

from app.core.config import ADMIN_USERNAME
from app.core.security import leer_token

# El token viaja en una cookie httpOnly emitida por el backend. El frontend
# reenvía /api al backend, así que la cookie es del mismo origen.
COOKIE_TOKEN = "token"


def requiere_admin(request: Request) -> str:
    """Devuelve el usuario si la petición trae una sesión de admin válida."""
    token = request.cookies.get(COOKIE_TOKEN)
    if not token:
        cabecera = request.headers.get("Authorization", "")
        if cabecera.lower().startswith("bearer "):
            token = cabecera[7:].strip()

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La sesión no está iniciada.",
        )

    usuario = leer_token(token)
    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La sesión ha caducado. Vuelve a entrar.",
        )
    if usuario != ADMIN_USERNAME:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La sesión no es válida.",
        )
    return usuario
