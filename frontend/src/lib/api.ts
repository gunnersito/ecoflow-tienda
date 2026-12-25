import axios from "axios";

import type { EstadoPedido, Pedido, Producto, ProductoEntrada } from "@/lib/tipos";

// Las peticiones van a /api del propio origen: next.config.ts reenvía esa ruta
// a la API (variable API_URL). Al ser same-origin no hace falta CORS y la
// cookie de sesión del admin funciona con SameSite=Lax.
export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

/** Saca el mensaje de error que manda la API, o uno genérico si no hay. */
export function mensajeError(error: unknown, porDefecto = "No se ha podido completar la operación."): string {
  if (axios.isAxiosError(error)) {
    const detalle = error.response?.data?.detail;
    if (typeof detalle === "string" && detalle) return detalle;
    if (!error.response) {
      return "No se ha podido conectar con la tienda. Comprueba tu conexión e inténtalo de nuevo.";
    }
  }
  return porDefecto;
}

/** True si la API ha respondido 401 (sesión no iniciada o caducada). */
export function esNoAutorizado(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

// ============================================================
// TIENDA (público)
// ============================================================
export async function listarProductos(): Promise<Producto[]> {
  const { data } = await api.get<Producto[]>("/productos");
  return data;
}

export async function obtenerProducto(slug: string): Promise<Producto> {
  const { data } = await api.get<Producto>(`/productos/${encodeURIComponent(slug)}`);
  return data;
}

export type ConfigTienda = {
  moneda: string;
  envio_cents: number;
  envio_gratis_desde_cents: number;
};

export async function obtenerConfigTienda(): Promise<ConfigTienda> {
  const { data } = await api.get<ConfigTienda>("/tienda/config");
  return data;
}

export async function crearCheckout(
  items: { producto_id: number; cantidad: number }[],
): Promise<{ url: string; session_id: string }> {
  const { data } = await api.post<{ url: string; session_id: string }>("/pedidos/checkout", { items });
  return data;
}

export async function confirmarPedido(sessionId: string): Promise<Pedido> {
  const { data } = await api.post<Pedido>("/pedidos/confirmar", { session_id: sessionId });
  return data;
}

export async function obtenerPedidoPorSesion(sessionId: string): Promise<Pedido> {
  const { data } = await api.get<Pedido>(`/pedidos/sesion/${encodeURIComponent(sessionId)}`);
  return data;
}

// ============================================================
// ADMINISTRACIÓN
// ============================================================
export async function iniciarSesion(username: string, password: string) {
  const { data } = await api.post<{ username: string }>("/auth/login", { username, password });
  return data;
}

export async function cerrarSesion() {
  try {
    await api.post("/auth/logout");
  } catch {
    // Aunque la API falle, la sesión local se cierra igual.
  }
}

export async function sesionActual(): Promise<{ username: string }> {
  const { data } = await api.get<{ username: string }>("/auth/me");
  return data;
}

export async function listarProductosAdmin(): Promise<Producto[]> {
  const { data } = await api.get<Producto[]>("/admin/productos");
  return data;
}

export async function crearProducto(datos: ProductoEntrada): Promise<Producto> {
  const { data } = await api.post<Producto>("/admin/productos", datos);
  return data;
}

export async function actualizarProducto(id: number, datos: ProductoEntrada): Promise<Producto> {
  const { data } = await api.put<Producto>(`/admin/productos/${id}`, datos);
  return data;
}

export async function eliminarProducto(id: number): Promise<void> {
  await api.delete(`/admin/productos/${id}`);
}

export async function listarPedidos(): Promise<Pedido[]> {
  const { data } = await api.get<Pedido[]>("/pedidos");
  return data;
}

export async function actualizarEstadoPedido(id: number, estado: EstadoPedido): Promise<Pedido> {
  const { data } = await api.patch<Pedido>(`/pedidos/${id}`, { estado });
  return data;
}
