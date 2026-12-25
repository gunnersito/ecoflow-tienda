"""
Conexión a la base de datos y creación de las tablas.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import DATABASE_URL


class Base(DeclarativeBase):
    pass


# SQLite (local) necesita permitir el uso de la conexión desde varios hilos.
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def get_db():
    """Una sesión de base de datos por petición; se cierra al terminar."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Crea las tablas que falten."""
    from app import models  # noqa: F401  (registra las tablas en Base)

    Base.metadata.create_all(bind=engine)
