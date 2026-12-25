"""
Productos de ejemplo con los que arranca la tienda.

Solo se siembran si la tabla de productos está vacía. Se pueden editar,
borrar o añadir más desde el panel de administración (/admin).
Los precios son de ejemplo: cámbialos por los tuyos antes de vender.
"""
import logging

from sqlalchemy.orm import Session

from app.models import Producto

logger = logging.getLogger(__name__)

PRODUCTOS_SEMILLA = [
    {
        "slug": "delta-2",
        "nombre": "EcoFlow DELTA 2",
        "categoria": "Estaciones de energía",
        "precio_cents": 89900,
        "precio_anterior_cents": 99900,
        "stock": 8,
        "imagen": "/productos/delta-2.svg",
        "descripcion": (
            "Estación de energía portátil de 1.024 Wh y 1.800 W de potencia. "
            "Alimenta la nevera, el portátil y pequeños electrodomésticos en casa "
            "o de viaje. Batería LiFePO4 con más de 3.000 ciclos de carga y carga "
            "completa en unas 5 horas."
        ),
    },
    {
        "slug": "delta-3-plus",
        "nombre": "EcoFlow DELTA 3 Plus",
        "categoria": "Estaciones de energía",
        "precio_cents": 104900,
        "precio_anterior_cents": 119900,
        "stock": 6,
        "imagen": "/productos/delta-3-plus.svg",
        "descripcion": (
            "Estación de energía portátil de 1.024 Wh y 1.800 W. Se puede ampliar "
            "con baterías extra, carga rápida en torno a 1 hora y control desde la "
            "aplicación del móvil. Iluminación de emergencia integrada."
        ),
    },
    {
        "slug": "river-2",
        "nombre": "EcoFlow RIVER 2",
        "categoria": "Estaciones de energía",
        "precio_cents": 25900,
        "precio_anterior_cents": 29900,
        "stock": 14,
        "imagen": "/productos/river-2.svg",
        "descripcion": (
            "Estación de energía portátil y ligera: 256 Wh y 300 W. Pesa solo "
            "3,5 kg, se carga al 80 % en 48 minutos y es ideal para escapadas, "
            "acampada o cortes de luz."
        ),
    },
    {
        "slug": "delta-pro-3",
        "nombre": "EcoFlow DELTA Pro 3",
        "categoria": "Estaciones de energía",
        "precio_cents": 329900,
        "precio_anterior_cents": None,
        "stock": 3,
        "imagen": "/productos/delta-pro-3.svg",
        "descripcion": (
            "La estación de energía más potente de la gama. 4.096 Wh ampliables "
            "hasta 12 kWh y 4.000 W de salida para alimentar equipos de gran "
            "consumo en casa, en una obra o en una autocaravana."
        ),
    },
    {
        "slug": "glacier",
        "nombre": "EcoFlow GLACIER",
        "categoria": "Neveras portátiles",
        "precio_cents": 109900,
        "precio_anterior_cents": 119900,
        "stock": 4,
        "imagen": "/productos/glacier.svg",
        "descripcion": (
            "Nevera portátil con congelador y cuidado del hielo. Hace hielo en "
            "unos 12 minutos, tiene 38 litros de capacidad y se puede llevar a "
            "cualquier parte con una batería extra."
        ),
    },
    {
        "slug": "panel-solar-110w",
        "nombre": "Panel solar portátil 110 W",
        "categoria": "Energía solar",
        "precio_cents": 27900,
        "precio_anterior_cents": 32900,
        "stock": 12,
        "imagen": "/productos/panel-solar-110w.svg",
        "descripcion": (
            "Panel solar plegable de 110 W, ligero y resistente al agua. Se "
            "conecta a las estaciones de energía EcoFlow para cargarlas con luz "
            "solar en cualquier sitio."
        ),
    },
    {
        "slug": "rapid-65w",
        "nombre": "EcoFlow RAPID 65 W",
        "categoria": "Accesorios",
        "precio_cents": 5900,
        "precio_anterior_cents": None,
        "stock": 20,
        "imagen": "/productos/rapid-65w.svg",
        "descripcion": (
            "Cargador de sobremesa GaN de 65 W con varios puertos USB-C y USB-A. "
            "Carga el móvil, la tablet y el portátil a la vez y pesa menos que un "
            "cargador de portátil normal."
        ),
    },
]


def sembrar_productos(db: Session) -> int:
    """Crea los productos de ejemplo si la tabla está vacía. Devuelve cuántos creó."""
    if db.query(Producto).first() is not None:
        return 0

    for datos in PRODUCTOS_SEMILLA:
        db.add(Producto(**datos, activo=True))
    db.commit()
    logger.info("Sembrados %s productos de ejemplo", len(PRODUCTOS_SEMILLA))
    return len(PRODUCTOS_SEMILLA)
