"use client";

import { useEffect, useMemo, useState } from "react";
import { BatteryCharging, ShieldCheck, Truck } from "lucide-react";

import ProductoCard from "@/components/ProductoCard";
import { listarProductos, mensajeError } from "@/lib/api";
import type { Producto } from "@/lib/tipos";

const TODAS = "Todas";

export default function InicioPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoria, setCategoria] = useState<string>(TODAS);

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      setProductos(await listarProductos());
    } catch (e) {
      setError(mensajeError(e, "No se ha podido cargar el catálogo."));
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    // Se pide el catálogo al abrir la página; el estado solo cambia cuando
    // responde la API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void cargar();
  }, []);

  const categorias = useMemo(
    () => [TODAS, ...Array.from(new Set(productos.map((p) => p.categoria)))],
    [productos],
  );

  const visibles = useMemo(
    () =>
      categoria === TODAS
        ? productos
        : productos.filter((p) => p.categoria === categoria),
    [productos, categoria],
  );

  return (
    <>
      {/* Portada */}
      <section className="relative overflow-hidden bg-tinta-950 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-eco-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-lima-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-lima-300">
            <BatteryCharging className="size-3.5" aria-hidden />
            Energía portátil EcoFlow
          </span>
          <h1 className="mt-5 max-w-2xl text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">
            Energía en cualquier sitio. <span className="text-lima-400">Sin enchufe.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">
            Estaciones de energía, paneles solares y accesorios EcoFlow para casa,
            viajes, acampada y cortes de luz. Pago seguro con tarjeta.
          </p>
          <a
            href="#catalogo"
            className="mt-8 inline-flex items-center justify-center rounded-xl bg-lima-400 px-5 py-3 text-sm font-semibold text-tinta-950 transition hover:bg-lima-300"
          >
            Ver productos
          </a>

          <ul className="mt-10 grid max-w-2xl gap-3 text-sm text-white/75 sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Truck className="size-4 shrink-0 text-lima-400" aria-hidden />
              Envío a toda Cuba
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 shrink-0 text-lima-400" aria-hidden />
              Pago seguro con Stripe
            </li>
            <li className="flex items-center gap-2">
              <BatteryCharging className="size-4 shrink-0 text-lima-400" aria-hidden />
              Estaciones, paneles y más
            </li>
          </ul>
        </div>
      </section>

      {/* Catálogo */}
      <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-12 pb-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-tinta-950">Catálogo</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Precios con impuestos incluidos. Elige un producto para ver los detalles.
            </p>
          </div>
        </div>

        {!cargando && !error && categorias.length > 2 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {categorias.map((nombre) => {
              const activa = nombre === categoria;
              return (
                <button
                  key={nombre}
                  type="button"
                  onClick={() => setCategoria(nombre)}
                  aria-pressed={activa}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    activa
                      ? "bg-tinta-950 text-white"
                      : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
                  }`}
                >
                  {nombre}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-8">
          {cargando && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Cargando productos">
              {Array.from({ length: 6 }).map((_, indice) => (
                <div key={indice} className="overflow-hidden rounded-2xl border border-black/5 bg-white">
                  <div className="aspect-square animate-pulse bg-neutral-100" />
                  <div className="space-y-2 p-4">
                    <div className="h-3 w-20 animate-pulse rounded bg-neutral-100" />
                    <div className="h-5 w-40 animate-pulse rounded bg-neutral-100" />
                    <div className="h-5 w-24 animate-pulse rounded bg-neutral-100" />
                    <div className="mt-4 h-10 w-full animate-pulse rounded-xl bg-neutral-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!cargando && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="text-sm font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => void cargar()}
                className="mt-4 rounded-xl bg-tinta-950 px-4 py-2 text-sm font-semibold text-white hover:bg-tinta-800"
              >
                Reintentar
              </button>
            </div>
          )}

          {!cargando && !error && visibles.length === 0 && (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
              Todavía no hay productos publicados. Entra en el panel de
              administración para añadirlos.
            </div>
          )}

          {!cargando && !error && visibles.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibles.map((producto) => (
                <ProductoCard key={producto.id} producto={producto} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
