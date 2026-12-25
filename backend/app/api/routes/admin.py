"""
Panel de administración: gestión de productos.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import requiere_admin
from app.core.database import get_db
from app.models import LineaPedido, Pedido, Producto
from app.schemas import ProductoEntrada, ProductoSalida

router = APIRouter(
    prefix="/admin/productos",
    tags=["Administración"],
    dependencies=[Depends(requiere_admin)],
)


def _producto_o_404(db: Session, producto_id: int) -> Producto:
    producto = db.get(Producto, producto_id)
    if producto is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El producto no existe.",
        )
    return producto


def _slug_libre(db: Session, slug: str, excluir_id: int | None = None) -> None:
    consulta = db.query(Producto).filter(func.lower(Producto.slug) == slug.lower())
    if excluir_id is not None:
        consulta = consulta.filter(Producto.id != excluir_id)
    if consulta.first() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Ya existe un producto con el slug '{slug}'. Usa otro.",
        )


@router.get("", response_model=list[ProductoSalida])
def listar_todos(db: Session = Depends(get_db)):
    """Todos los productos, también los ocultos o agotados."""
    return db.query(Producto).order_by(Producto.id).all()


@router.post("", response_model=ProductoSalida, status_code=status.HTTP_201_CREATED)
def crear_producto(datos: ProductoEntrada, db: Session = Depends(get_db)):
    slug = datos.slug.strip().lower()
    _slug_libre(db, slug)

    producto = Producto(**datos.model_dump(exclude={"slug"}), slug=slug)
    db.add(producto)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Ya existe un producto con el slug '{slug}'. Usa otro.",
        )
    db.refresh(producto)
    return producto


@router.put("/{producto_id}", response_model=ProductoSalida)
def actualizar_producto(
    producto_id: int, datos: ProductoEntrada, db: Session = Depends(get_db)
):
    producto = _producto_o_404(db, producto_id)
    slug = datos.slug.strip().lower()
    _slug_libre(db, slug, excluir_id=producto_id)

    for campo, valor in datos.model_dump(exclude={"slug"}).items():
        setattr(producto, campo, valor)
    producto.slug = slug

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Ya existe un producto con el slug '{slug}'. Usa otro.",
        )
    db.refresh(producto)
    return producto


@router.delete("/{producto_id}")
def eliminar_producto(producto_id: int, db: Session = Depends(get_db)):
    """
    Borra un producto. Las líneas de pedidos antiguos se quedan con su nombre y
    su precio; solo pierden el enlace al producto.
    """
    producto = _producto_o_404(db, producto_id)

    # Con bases que no aplican ON DELETE SET NULL solas (SQLite sin claves
    # foráneas activas), se desenlazan a mano para no dejar líneas rotas.
    db.query(LineaPedido).filter(LineaPedido.producto_id == producto_id).update(
        {LineaPedido.producto_id: None}, synchronize_session=False
    )
    db.delete(producto)
    db.commit()
    return {"ok": True}
