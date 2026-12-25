"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";

import { useCarrito } from "@/components/CarritoProvider";
import { formatearPrecio } from "@/lib/formato";
import type { Producto } from "@/lib/tipos";

/** Porcentaje de descuento si hay precio anterior y es mayor que el actual. */
export function descuentoDe(producto: Producto): number | null {
  const anterior = producto.precio_anterior_cents;
  if (!anterior || anterior <= producto.precio_cents) return null;
  return Math.round((1 - producto.precio_cents / anterior) * 100);
}

export function EtiquetaStock({ stock }: { stock: number }) {
  if (stock <= 0) {
    return <span className="text-xs font-semibold text-red-600">Agotado</span>;
  }
  if (stock <= 5) {
    return (
      <span className="text-xs font-semibold text-amber-600">
        Últimas {stock} {stock === 1 ? "unidad" : "unidades"}
      </span>
    );
  }
  return <span className="text-xs font-semibold text-eco-700">En stock</span>;
}

export default function ProductoCard({ producto }: { producto: Producto }) {
  const { agregar } = useCarrito();
  const [agregado, setAgregado] = useState(false);
  const descuento = descuentoDe(producto);
  const agotado = producto.stock <= 0;

  function anadir() {
    agregar(producto, 1);
    setAgregado(true);
    window.setTimeout(() => setAgregado(false), 1400);
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5">
      <Link
        href={`/producto/${producto.slug}`}
        className="relative block aspect-square overflow-hidden bg-neutral-100"
        aria-label={producto.nombre}
      >
        {producto.imagen ? (
          // La imagen puede ser una ruta local o una URL externa puesta desde el
          // panel: <img> evita tener que dar de alta cada dominio.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-sm text-neutral-400">
            Sin imagen
          </span>
        )}
        {descuento !== null && (
          <span className="absolute top-3 left-3 rounded-full bg-lima-400 px-2.5 py-1 text-xs font-bold text-tinta-950">
            -{descuento} %
          </span>
        )}
        {agotado && (
          <span className="absolute top-3 right-3 rounded-full bg-tinta-950/85 px-2.5 py-1 text-xs font-semibold text-white">
            Agotado
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
          {producto.categoria}
        </p>
        <h3 className="mt-1 text-base leading-snug font-semibold text-tinta-950">
          <Link href={`/producto/${producto.slug}`} className="hover:underline">
            {producto.nombre}
          </Link>
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-bold text-tinta-950">
            {formatearPrecio(producto.precio_cents)}
          </span>
          {descuento !== null && producto.precio_anterior_cents !== null && (
            <span className="text-sm text-neutral-400 line-through">
              {formatearPrecio(producto.precio_anterior_cents)}
            </span>
          )}
        </div>

        <div className="mt-1">
          <EtiquetaStock stock={producto.stock} />
        </div>

        <button
          type="button"
          onClick={anadir}
          disabled={agotado}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-tinta-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-eco-600 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
        >
          {agotado ? (
            "Agotado"
          ) : agregado ? (
            <>
              <Check className="size-4" aria-hidden />
              Añadido al carrito
            </>
          ) : (
            <>
              <Plus className="size-4" aria-hidden />
              Añadir al carrito
            </>
          )}
        </button>
      </div>
    </article>
  );
}
