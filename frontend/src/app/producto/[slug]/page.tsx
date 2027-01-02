"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from "lucide-react";

import { useCarrito } from "@/components/CarritoProvider";
import { descuentoDe, EtiquetaStock } from "@/components/ProductoCard";
import { mensajeError, obtenerProducto } from "@/lib/api";
import { formatearPrecio } from "@/lib/formato";
import type { Producto } from "@/lib/tipos";

export default function ProductoPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { agregar } = useCarrito();

  const [producto, setProducto] = useState<Producto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  const slug = params.slug;

  useEffect(() => {
    let activo = true;
    async function cargar() {
      setCargando(true);
      setError(null);
      try {
        const datos = await obtenerProducto(String(slug));
        if (activo) {
          setProducto(datos);
          setCantidad(1);
        }
      } catch (e) {
        if (activo) setError(mensajeError(e, "No se ha podido cargar el producto."));
      } finally {
        if (activo) setCargando(false);
      }
    }
    void cargar();
    return () => {
      activo = false;
    };
  }, [slug]);

  if (cargando) {
    return (
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-neutral-200/60" />
        <div className="space-y-4 py-4">
          <div className="h-3 w-24 animate-pulse rounded bg-neutral-200" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-neutral-200" />
          <div className="h-7 w-32 animate-pulse rounded bg-neutral-200" />
          <div className="h-24 w-full animate-pulse rounded bg-neutral-200" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-neutral-200" />
        </div>
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <p className="text-sm font-medium text-red-700">
          {error ?? "El producto no existe o ya no está disponible."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-tinta-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-tinta-800"
        >
          <ChevronLeft className="size-4" aria-hidden />
          Volver a la tienda
        </Link>
      </div>
    );
  }

  const descuento = descuentoDe(producto);
  const agotado = producto.stock <= 0;
  const maximo = Math.max(1, producto.stock);

  function anadir() {
    if (!producto || agotado) return;
    agregar(producto, cantidad);
    setAgregado(true);
    window.setTimeout(() => setAgregado(false), 1400);
  }

  function comprarYa() {
    if (!producto || agotado) return;
    agregar(producto, cantidad);
    router.push("/carrito");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm font-medium text-neutral-600 hover:text-tinta-950"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Volver a la tienda
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Imagen */}
        <div className="relative overflow-hidden rounded-3xl border border-black/5 bg-white">
          {producto.imagen ? (
            // La imagen puede ser una ruta local o una URL externa puesta desde
            // el panel: <img> evita tener que dar de alta cada dominio.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={producto.imagen}
              alt={producto.nombre}
              className="aspect-square size-full object-cover"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center text-sm text-neutral-400">
              Sin imagen
            </div>
          )}
          {descuento !== null && (
            <span className="absolute top-4 left-4 rounded-full bg-lima-400 px-3 py-1 text-sm font-bold text-tinta-950">
              -{descuento} %
            </span>
          )}
        </div>

        {/* Información */}
        <div className="flex flex-col justify-center">
          <p className="text-xs font-semibold tracking-wider text-neutral-500 uppercase">
            {producto.categoria}
          </p>
          <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-tinta-950 sm:text-4xl">
            {producto.nombre}
          </h1>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-tinta-950">
              {formatearPrecio(producto.precio_cents)}
            </span>
            {descuento !== null && producto.precio_anterior_cents !== null && (
              <span className="text-lg text-neutral-400 line-through">
                {formatearPrecio(producto.precio_anterior_cents)}
              </span>
            )}
            <span className="text-xs text-neutral-500">Impuestos incluidos</span>
          </div>

          <div className="mt-2">
            <EtiquetaStock stock={producto.stock} />
          </div>

          {producto.descripcion && (
            <p className="mt-6 text-[15px] leading-relaxed whitespace-pre-line text-neutral-700">
              {producto.descripcion}
            </p>
          )}

          {/* Cantidad y compra */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex h-12 items-center rounded-xl border border-neutral-200 bg-white">
              <button
                type="button"
                onClick={() => setCantidad((actual) => Math.max(1, actual - 1))}
                disabled={agotado || cantidad <= 1}
                className="flex h-full w-11 items-center justify-center text-neutral-600 transition hover:text-tinta-950 disabled:opacity-30"
                aria-label="Quitar una unidad"
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <span className="w-10 text-center text-sm font-semibold" aria-live="polite">
                {agotado ? 0 : cantidad}
              </span>
              <button
                type="button"
                onClick={() => setCantidad((actual) => Math.min(maximo, actual + 1))}
                disabled={agotado || cantidad >= maximo}
                className="flex h-full w-11 items-center justify-center text-neutral-600 transition hover:text-tinta-950 disabled:opacity-30"
                aria-label="Añadir una unidad"
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </div>

            <button
              type="button"
              onClick={anadir}
              disabled={agotado}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-tinta-950 px-5 text-sm font-semibold text-white transition hover:bg-eco-600 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
            >
              <ShoppingCart className="size-4" aria-hidden />
              {agotado ? "Agotado" : agregado ? "Añadido al carrito" : "Añadir al carrito"}
            </button>
          </div>

          {!agotado && (
            <button
              type="button"
              onClick={comprarYa}
              className="mt-3 flex h-12 items-center justify-center rounded-xl border border-tinta-950 px-5 text-sm font-semibold text-tinta-950 transition hover:bg-tinta-950 hover:text-white"
            >
              Comprar ahora
            </button>
          )}

          <ul className="mt-8 grid gap-2 border-t border-black/5 pt-6 text-sm text-neutral-600">
            <li className="flex items-center gap-2">
              <Truck className="size-4 text-eco-600" aria-hidden />
              Envío a toda Cuba. Gastos calculados en el carrito.
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-eco-600" aria-hidden />
              Pago seguro con tarjeta a través de Stripe.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
