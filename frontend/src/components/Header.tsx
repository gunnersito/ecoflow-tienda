"use client";

import Link from "next/link";
import { ShoppingCart, Zap } from "lucide-react";

import { useCarrito } from "@/components/CarritoProvider";

export default function Header() {
  const { cantidadTotal, listo } = useCarrito();

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-tinta-950 text-lima-400">
            <Zap className="size-5" strokeWidth={2.5} aria-hidden />
          </span>
          <span className="leading-none">
            <span className="block text-sm font-bold tracking-[0.18em] text-tinta-950">
              ECOFLOW
            </span>
            <span className="block text-[11px] font-medium tracking-[0.22em] text-neutral-500">
              TIENDA
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-3">
          <Link
            href="/"
            className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-tinta-950"
          >
            Productos
          </Link>
          <Link
            href="/carrito"
            className="relative flex items-center gap-2 rounded-xl bg-tinta-950 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-tinta-800"
            aria-label={`Carrito, ${cantidadTotal} ${cantidadTotal === 1 ? "artículo" : "artículos"}`}
          >
            <ShoppingCart className="size-4" aria-hidden />
            <span className="hidden sm:inline">Carrito</span>
            {listo && cantidadTotal > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-lima-400 px-1.5 text-xs font-bold text-tinta-950">
                {cantidadTotal}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
