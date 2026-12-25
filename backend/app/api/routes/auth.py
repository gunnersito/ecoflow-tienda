"""
Entrada y salida del panel de administración.
"""
import hmac

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.api.deps import COOKIE_TOKEN, requiere_admin
from app.core.config import ADMIN_PASSWORD, ADMIN_USERNAME, FRONTEND_URL
from app.core.security import caducidad_segundos, crear_token
from app.schemas import LoginEntrada, SesionSalida

router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post("/login", response_model=SesionSalida)
def login(datos: LoginEntrada, response: Response):
    # compare_digest tarda lo mismo aunque el texto falle pronto: no da pistas
    # sobre la contraseña por el tiempo de respuesta.
    usuario_ok = hmac.compare_digest(datos.username.strip(), ADMIN_USERNAME)
    clave_ok = hmac.compare_digest(datos.password, ADMIN_PASSWORD)
    if not (usuario_ok and clave_ok):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario o contraseña incorrectos.",
        )

    token = crear_token(ADMIN_USERNAME)
    response.set_cookie(
        key=COOKIE_TOKEN,
        value=token,
        httponly=True,
        # En local (http) la cookie no puede ser Secure; en producción sí.
        secure=FRONTEND_URL.startswith("https://"),
        samesite="lax",
        path="/",
        max_age=caducidad_segundos(),
    )
    return SesionSalida(username=ADMIN_USERNAME)


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_TOKEN, path="/")
    return {"ok": True}


@router.get("/me", response_model=SesionSalida)
def sesion_actual(usuario: str = Depends(requiere_admin)):
    return SesionSalida(username=usuario)
