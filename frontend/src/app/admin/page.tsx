"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Package, ShoppingBag, Store } from "lucide-react";

import {
  actualizarEstadoPedido,
  actualizarProducto,
  cerrarSesion,
  crearProducto,
  eliminarProducto,
  esNoAutorizado,
  listarPedidos,
  listarProductosAdmin,
  mensajeError,
  sesionActual,
} from "@/lib/api";
import type { EstadoPedido, Pedido, Producto, ProductoEntrada } from "@/lib/tipos";

import FormularioProducto from "./components/FormularioProducto";
import TablaPedidos from "./components/TablaPedidos";
import TablaProductos from "./components/TablaProductos";

type Pestana = "pedidos" | "productos";

export default function AdminPage() {
  const router = useRouter();

  const [usuario, setUsuario] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pestana, setPestana] = useState<Pestana>("pedidos");

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);

  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [actualizandoPedidoId, setActualizandoPedidoId] = useState<number | null>(null);

  const salirAlLogin = useCallback(() => router.replace("/admin/login"), [router]);

  // silencioso = true refresca los datos sin tapar la tabla con el esqueleto
  // de carga (al crear, editar o borrar un producto).
  const cargarDatos = useCallback(
    async (silencioso = false) => {
      if (!silencioso) setCargando(true);
      setError(null);
      try {
        const [listaProductos, listaPedidos] = await Promise.all([
          listarProductosAdmin(),
          listarPedidos(),
        ]);
        setProductos(listaProductos);
        setPedidos(listaPedidos);
      } catch (e) {
        if (esNoAutorizado(e)) {
          salirAlLogin();
          return;
        }
        setError(mensajeError(e, "No se han podido cargar los datos del panel."));
      } finally {
        if (!silencioso) setCargando(false);
      }
    },
    [salirAlLogin],
  );

  // Al abrir el panel se comprueba que la sesión de admin sigue viva.
  useEffect(() => {
    let activo = true;
    async function comprobar() {
      try {
        const sesion = await sesionActual();
        if (activo) setUsuario(sesion.username);
      } catch (e) {
        if (esNoAutorizado(e)) {
          salirAlLogin();
          return;
        }
        if (activo) {
          setError(mensajeError(e));
          setCargando(false);
        }
      }
    }
    void comprobar();
    return () => {
      activo = false;
    };
  }, [salirAlLogin]);

  useEffect(() => {
    if (!usuario) return;
    // La carga empieza en cuanto hay sesión; el estado solo cambia cuando
    // responde la API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void cargarDatos();
  }, [usuario, cargarDatos]);

  function mostrarAviso(texto: string) {
    setAviso(texto);
    window.setTimeout(() => setAviso(null), 3000);
  }

  function abrirNuevo() {
    setProductoEditando(null);
    setFormularioAbierto(true);
  }

  function abrirEditar(producto: Producto) {
    setProductoEditando(producto);
    setFormularioAbierto(true);
  }

  function cerrarFormulario() {
    if (eliminandoId !== null) return;
    setFormularioAbierto(false);
    setProductoEditando(null);
  }

  async function guardarProducto(datos: ProductoEntrada) {
    if (productoEditando) {
      await actualizarProducto(productoEditando.id, datos);
      mostrarAviso("Producto actualizado.");
    } else {
      await crearProducto(datos);
      mostrarAviso("Producto creado.");
    }
    setFormularioAbierto(false);
    setProductoEditando(null);
    await cargarDatos(true);
  }

  async function borrarProducto(producto: Producto) {
    const seguro = window.confirm(
      `¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`,
    );
    if (!seguro) return;

    setError(null);
    setEliminandoId(producto.id);
    try {
      await eliminarProducto(producto.id);
      mostrarAviso("Producto eliminado.");
      await cargarDatos(true);
    } catch (e) {
      if (esNoAutorizado(e)) {
        salirAlLogin();
        return;
      }
      setError(mensajeError(e, "No se ha podido eliminar el producto."));
    } finally {
      setEliminandoId(null);
    }
  }

  async function cambiarEstadoPedido(pedidoId: number, estado: EstadoPedido) {
    setError(null);
    setActualizandoPedidoId(pedidoId);
    try {
      const actualizado = await actualizarEstadoPedido(pedidoId, estado);
      setPedidos((actuales) =>
        actuales.map((pedido) => (pedido.id === pedidoId ? actualizado : pedido)),
      );
      mostrarAviso(`Pedido nº ${pedidoId}: estado "${estado}".`);
    } catch (e) {
      if (esNoAutorizado(e)) {
        salirAlLogin();
        return;
      }
      setError(mensajeError(e, "No se ha podido cambiar el estado del pedido."));
    } finally {
      setActualizandoPedidoId(null);
    }
  }

  async function salir() {
    await cerrarSesion();
    router.replace("/admin/login");
  }

  if (!usuario) {
    if (cargando) {
      return (
        <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-neutral-500 sm:px-6">
          Comprobando la sesión…
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <p className="text-sm font-medium text-red-700">{error ?? "No se ha podido abrir el panel."}</p>
        <Link
          href="/admin/login"
          className="mt-6 inline-flex rounded-xl bg-tinta-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-tinta-800"
        >
          Ir al inicio de sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Cabecera del panel */}
      <div className="flex flex-col gap-4 rounded-3xl bg-tinta-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-lima-400 uppercase">
            Administración
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Panel de la tienda</h1>
          <p className="mt-1 text-sm text-white/60">Sesión iniciada como {usuario}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <Store className="size-4" aria-hidden />
            Ver tienda
          </Link>
          <button
            type="button"
            onClick={() => void salir()}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <LogOut className="size-4" aria-hidden />
            Cerrar sesión
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {aviso && (
        <p
          role="status"
          className="mt-5 rounded-xl border border-eco-200 bg-eco-50 px-4 py-3 text-sm font-medium text-eco-700"
        >
          {aviso}
        </p>
      )}

      {/* Pestañas */}
      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={() => setPestana("pedidos")}
          aria-pressed={pestana === "pedidos"}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            pestana === "pedidos"
              ? "bg-tinta-950 text-white"
              : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
          }`}
        >
          <ShoppingBag className="size-4" aria-hidden />
          Pedidos
          <span
            className={`rounded-full px-1.5 py-0.5 text-xs ${
              pestana === "pedidos" ? "bg-white/15" : "bg-neutral-100"
            }`}
          >
            {pedidos.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setPestana("productos")}
          aria-pressed={pestana === "productos"}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            pestana === "productos"
              ? "bg-tinta-950 text-white"
              : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
          }`}
        >
          <Package className="size-4" aria-hidden />
          Productos
          <span
            className={`rounded-full px-1.5 py-0.5 text-xs ${
              pestana === "productos" ? "bg-white/15" : "bg-neutral-100"
            }`}
          >
            {productos.length}
          </span>
        </button>
      </div>

      <div className="mt-6">
        {cargando ? (
          <div className="h-48 animate-pulse rounded-2xl border border-black/5 bg-white" />
        ) : pestana === "pedidos" ? (
          <TablaPedidos
            pedidos={pedidos}
            onCambiarEstado={cambiarEstadoPedido}
            actualizandoId={actualizandoPedidoId}
          />
        ) : (
          <TablaProductos
            productos={productos}
            onNuevo={abrirNuevo}
            onEditar={abrirEditar}
            onEliminar={(producto) => void borrarProducto(producto)}
            eliminandoId={eliminandoId}
          />
        )}
      </div>

      {formularioAbierto && (
        <FormularioProducto
          producto={productoEditando}
          onGuardar={guardarProducto}
          onCerrar={cerrarFormulario}
        />
      )}
    </div>
  );
}
