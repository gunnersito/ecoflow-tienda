"""
Catálogo público de productos.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Producto
from app.schemas import ProductoSalida

router = APIRouter(prefix="/productos", tags=["Productos"])


@router.get("", response_model=list[ProductoSalida])
def listar_productos(db: Session = Depends(get_db)):
    """Productos activos, en el orden en que se dieron de alta."""
    return (
        db.query(Producto)
        .filter(Producto.activo.is_(True))
        .order_by(Producto.id)
        .all()
    )


@router.get("/{slug}", response_model=ProductoSalida)
def obtener_producto(slug: str, db: Session = Depends(get_db)):
    """Un producto activo por su slug (el de la URL)."""
    producto = (
        db.query(Producto)
        .filter(Producto.slug == slug, Producto.activo.is_(True))
        .first()
    )
    if producto is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El producto no existe o ya no está disponible.",
        )
    return producto
