"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, CreditCard, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";

import { useCarrito } from "@/components/CarritoProvider";
import { crearCheckout, mensajeError, obtenerConfigTienda } from "@/lib/api";
import { formatearPrecio } from "@/lib/formato";

type ConfigTienda = {
  moneda: string;
  envio_cents: number;
  envio_gratis_desde_cents: number;
};

// Valores por defecto mientras llega la configuración real del backend.
const CONFIG_INICIAL: ConfigTienda = {
  moneda: "usd",
  envio_cents: 490,
  envio_gratis_desde_cents: 49900,
};

export default function CarritoPage() {
  const { lineas, subtotalCents, listo, cambiarCantidad, quitar } = useCarrito();
  const [config, setConfig] = useState<ConfigTienda>(CONFIG_INICIAL);
  const [pagando, setPagando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    obtenerConfigTienda()
      .then((datos) => {
        if (activo) setConfig(datos);
      })
      .catch(() => {
        // Si no llega la configuración se usan los valores por defecto; el
        // importe final lo calcula siempre el backend.
      });
    return () => {
      activo = false;
    };
  }, []);

  const envioCents =
    subtotalCents <= 0 || subtotalCents >= config.envio_gratis_desde_cents
      ? 0
      : config.envio_cents;
  const totalCents = subtotalCents + envioCents;
  const faltaParaEnvioGratis = config.envio_gratis_desde_cents - subtotalCents;

  async function pagar() {
    setError(null);
    setPagando(true);
    try {
      const { url } = await crearCheckout(
        lineas.map((linea) => ({
          producto_id: linea.producto.id,
          cantidad: linea.cantidad,
        })),
      );
      // Stripe Checkout es otra web: se sale de la tienda para pagar.
      window.location.href = url;
    } catch (e) {
      setError(mensajeError(e, "No se ha podido iniciar el pago. Inténtalo de nuevo."));
      setPagando(false);
    }
  }

  if (!listo) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-label="Cargando carrito">
        <div className="h-8 w-40 animate-pulse rounded bg-neutral-200" />
        <div className="mt-6 h-40 w-full animate-pulse rounded-2xl bg-neutral-200/70" />
      </div>
    );
  }

  if (lineas.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-white text-neutral-400 shadow-sm">
          <ShoppingCart className="size-7" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-tinta-950">
          Tu carrito está vacío
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Añade una estación de energía, un panel solar o un accesorio para
          empezar tu pedido.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-tinta-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-eco-600"
        >
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm font-medium text-neutral-600 hover:text-tinta-950"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Seguir comprando
      </Link>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-tinta-950">Tu carrito</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Líneas */}
        <ul className="space-y-4">
          {lineas.map(({ producto, cantidad }) => (
            <li
              key={producto.id}
              className="flex gap-4 rounded-2xl border border-black/5 bg-white p-4"
            >
              <Link
                href={`/producto/${producto.slug}`}
                className="size-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:size-28"
              >
                {producto.imagen ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={producto.imagen}
                    alt={producto.nombre}
                    className="size-full object-cover"
                  />
                ) : null}
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                      {producto.categoria}
                    </p>
                    <Link
                      href={`/producto/${producto.slug}`}
                      className="block truncate text-sm font-semibold text-tinta-950 hover:underline sm:text-base"
                    >
                      {producto.nombre}
                    </Link>
                    <p className="mt-1 text-sm text-neutral-500">
                      {formatearPrecio(producto.precio_cents)} por unidad
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quitar(producto.id)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                    aria-label={`Quitar ${producto.nombre} del carrito`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <div className="flex h-9 items-center rounded-lg border border-neutral-200">
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(producto.id, cantidad - 1)}
                      disabled={cantidad <= 1}
                      className="flex h-full w-9 items-center justify-center text-neutral-600 transition hover:text-tinta-950 disabled:opacity-30"
                      aria-label={`Quitar una unidad de ${producto.nombre}`}
                    >
                      <Minus className="size-3.5" aria-hidden />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{cantidad}</span>
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(producto.id, cantidad + 1)}
                      disabled={cantidad >= Math.max(1, producto.stock)}
                      className="flex h-full w-9 items-center justify-center text-neutral-600 transition hover:text-tinta-950 disabled:opacity-30"
                      aria-label={`Añadir una unidad de ${producto.nombre}`}
                    >
                      <Plus className="size-3.5" aria-hidden />
                    </button>
                  </div>
                  <span className="text-base font-bold text-tinta-950">
                    {formatearPrecio(producto.precio_cents * cantidad)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Resumen */}
        <aside className="h-fit rounded-2xl border border-black/5 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-tinta-950">Resumen del pedido</h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-600">Subtotal</dt>
              <dd className="font-medium text-tinta-950">{formatearPrecio(subtotalCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-600">Envío</dt>
              <dd className="font-medium text-tinta-950">
                {envioCents === 0 ? (
                  <span className="text-eco-700">Gratis</span>
                ) : (
                  formatearPrecio(envioCents)
                )}
              </dd>
            </div>
            <div className="flex justify-between border-t border-black/5 pt-3 text-base">
              <dt className="font-semibold text-tinta-950">Total</dt>
              <dd className="font-bold text-tinta-950">{formatearPrecio(totalCents)}</dd>
            </div>
          </dl>

          {faltaParaEnvioGratis > 0 && (
            <p className="mt-4 rounded-xl bg-eco-50 px-3 py-2.5 text-xs leading-relaxed text-eco-700">
              Añade {formatearPrecio(faltaParaEnvioGratis)} más y el envío te sale
              gratis.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => void pagar()}
            disabled={pagando}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-eco-600 px-5 text-sm font-semibold text-white transition hover:bg-eco-700 disabled:cursor-wait disabled:opacity-70"
          >
            <CreditCard className="size-4" aria-hidden />
            {pagando ? "Conectando con Stripe…" : "Pagar con tarjeta"}
          </button>

          <p className="mt-3 text-center text-[11px] leading-relaxed text-neutral-500">
            Pago protegido por Stripe. Los datos de la tarjeta no pasan por esta
            tienda.
          </p>
        </aside>
      </div>
    </div>
  );
}
