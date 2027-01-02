export type Producto = {
  id: number;
  slug: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  /** Precio en céntimos de dólar (USD), impuestos incluidos. */
  precio_cents: number;
  /** Precio anterior (tachado) en céntimos, o null si no está de oferta. */
  precio_anterior_cents: number | null;
  stock: number;
  imagen: string;
  activo: boolean;
};

/** Datos que se envían al crear o editar un producto. */
export type ProductoEntrada = Omit<Producto, "id">;

export const ESTADOS_PEDIDO = [
  "pendiente",
  "pagado",
  "enviado",
  "entregado",
  "cancelado",
] as const;

export type EstadoPedido = (typeof ESTADOS_PEDIDO)[number];

export type LineaPedido = {
  id: number;
  producto_id: number | null;
  nombre: string;
  precio_cents: number;
  cantidad: number;
};

export type Pedido = {
  id: number;
  estado: EstadoPedido;
  cliente_email: string | null;
  cliente_nombre: string | null;
  subtotal_cents: number;
  envio_cents: number;
  total_cents: number;
  moneda: string;
  creado_en: string;
  pagado_en: string | null;
  lineas: LineaPedido[];
};
