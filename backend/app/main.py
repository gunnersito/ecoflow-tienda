"""
Punto de entrada de la API de la tienda.
"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import admin, auth, pedidos, productos, tienda
from app.core.config import CORS_ORIGINS
from app.core.database import SessionLocal, init_db
from app.seed import sembrar_productos

# Sin esto los logger.info() de la app no llegan a los logs del servidor.
logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Prepara la base de datos y los productos de ejemplo antes de atender."""
    init_db()
    db = SessionLocal()
    try:
        sembrar_productos(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Tienda EcoFlow API",
    description="API de la tienda: catálogo, pedidos, pagos con Stripe y administración.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    # La sesión del admin viaja en una cookie httpOnly.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Todos los routers cuelgan de /api
app.include_router(auth.router, prefix="/api")
app.include_router(productos.router, prefix="/api")
app.include_router(pedidos.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(tienda.router, prefix="/api")


@app.get("/")
async def root():
    return {
        "status": "ok",
        "message": "API de la Tienda EcoFlow funcionando correctamente",
        "version": "0.1.0",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
