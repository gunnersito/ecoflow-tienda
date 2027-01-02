"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { mensajeError } from "@/lib/api";
import { centimosADolares, crearSlug, dolaresACentimos } from "@/lib/formato";
import type { Producto, ProductoEntrada } from "@/lib/tipos";

type Props = {
  /** Producto que se edita, o null para crear uno nuevo. */
  producto: Producto | null;
  onGuardar: (datos: ProductoEntrada) => Promise<void>;
  onCerrar: () => void;
};

const CLASE_CAMPO =
  "w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-tinta-950 outline-none focus:border-eco-600 focus:ring-2 focus:ring-eco-600/20";
const CLASE_ETIQUETA = "mb-1.5 block text-sm font-medium text-neutral-700";

export default function FormularioProducto({ producto, onGuardar, onCerrar }: Props) {
  const [nombre, setNombre] = useState(producto?.nombre ?? "");
  const [slug, setSlug] = useState(producto?.slug ?? "");
  const [slugTocado, setSlugTocado] = useState(producto !== null);
  const [categoria, setCategoria] = useState(producto?.categoria ?? "Estaciones de energía");
  const [precio, setPrecio] = useState(centimosADolares(producto?.precio_cents ?? null));
  const [precioAnterior, setPrecioAnterior] = useState(
    centimosADolares(producto?.precio_anterior_cents ?? null),
  );
  const [stock, setStock] = useState(String(producto?.stock ?? 0));
  const [imagen, setImagen] = useState(producto?.imagen ?? "");
  const [descripcion, setDescripcion] = useState(producto?.descripcion ?? "");
  const [activo, setActivo] = useState(producto?.activo ?? true);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  function cambiarNombre(valor: string) {
    setNombre(valor);
    // Mientras no se toque el slug a mano, se genera solo a partir del nombre.
    if (!slugTocado) setSlug(crearSlug(valor));
  }

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);

    if (nombre.trim().length < 2) {
      setError("Escribe un nombre de al menos 2 letras.");
      return;
    }

    const slugLimpio = slug.trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slugLimpio)) {
      setError("El slug solo admite minúsculas, números y guiones (por ejemplo delta-2).");
      return;
    }

    const precioCents = dolaresACentimos(precio);
    if (precioCents === null) {
      setError("El precio no es válido. Escribe, por ejemplo, 899 o 899.50.");
      return;
    }

    let anteriorCents: number | null = null;
    if (precioAnterior.trim() !== "") {
      anteriorCents = dolaresACentimos(precioAnterior);
      if (anteriorCents === null) {
        setError("El precio anterior no es válido. Déjalo vacío si no hay oferta.");
        return;
      }
      if (anteriorCents <= precioCents) {
        setError("El precio anterior debe ser mayor que el precio actual.");
        return;
      }
    }

    const stockNumero = Number(stock);
    if (!Number.isInteger(stockNumero) || stockNumero < 0) {
      setError("El stock debe ser un número entero de 0 o más.");
      return;
    }

    setGuardando(true);
    try {
      await onGuardar({
        slug: slugLimpio,
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        categoria: categoria.trim() || "General",
        precio_cents: precioCents,
        precio_anterior_cents: anteriorCents,
        stock: stockNumero,
        imagen: imagen.trim(),
        activo,
      });
    } catch (e) {
      setError(mensajeError(e, "No se ha podido guardar el producto."));
      setGuardando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-tinta-950/60 p-4 py-10 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={producto ? "Editar producto" : "Nuevo producto"}
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget && !guardando) onCerrar();
      }}
    >
      <form
        onSubmit={(evento) => void enviar(evento)}
        className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-tinta-950">
              {producto ? "Editar producto" : "Nuevo producto"}
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Los precios se escriben en dólares (USD), con impuestos incluidos.
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-tinta-950 disabled:opacity-40"
            aria-label="Cerrar"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="producto-nombre" className={CLASE_ETIQUETA}>
              Nombre
            </label>
            <input
              id="producto-nombre"
              type="text"
              value={nombre}
              onChange={(evento) => cambiarNombre(evento.target.value)}
              className={CLASE_CAMPO}
              placeholder="EcoFlow DELTA 2"
            />
          </div>

          <div>
            <label htmlFor="producto-slug" className={CLASE_ETIQUETA}>
              Slug (dirección del producto)
            </label>
            <input
              id="producto-slug"
              type="text"
              value={slug}
              onChange={(evento) => {
                setSlugTocado(true);
                setSlug(evento.target.value.toLowerCase().replace(/\s+/g, "-"));
              }}
              className={CLASE_CAMPO}
              placeholder="delta-2"
            />
            <p className="mt-1 text-xs text-neutral-500">
              Se usará como /producto/&lt;slug&gt;. Solo minúsculas, números y guiones.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="producto-categoria" className={CLASE_ETIQUETA}>
                Categoría
              </label>
              <input
                id="producto-categoria"
                type="text"
                value={categoria}
                onChange={(evento) => setCategoria(evento.target.value)}
                className={CLASE_CAMPO}
                placeholder="Estaciones de energía"
              />
            </div>
            <div>
              <label htmlFor="producto-stock" className={CLASE_ETIQUETA}>
                Stock (unidades)
              </label>
              <input
                id="producto-stock"
                type="number"
                min={0}
                step={1}
                value={stock}
                onChange={(evento) => setStock(evento.target.value)}
                className={CLASE_CAMPO}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="producto-precio" className={CLASE_ETIQUETA}>
                Precio ($)
              </label>
              <input
                id="producto-precio"
                type="text"
                inputMode="decimal"
                value={precio}
                onChange={(evento) => setPrecio(evento.target.value)}
                className={CLASE_CAMPO}
                placeholder="899"
              />
            </div>
            <div>
              <label htmlFor="producto-precio-anterior" className={CLASE_ETIQUETA}>
                Precio anterior ($) <span className="font-normal text-neutral-400">— opcional</span>
              </label>
              <input
                id="producto-precio-anterior"
                type="text"
                inputMode="decimal"
                value={precioAnterior}
                onChange={(evento) => setPrecioAnterior(evento.target.value)}
                className={CLASE_CAMPO}
                placeholder="Si está de oferta"
              />
            </div>
          </div>

          <div>
            <label htmlFor="producto-imagen" className={CLASE_ETIQUETA}>
              Imagen (ruta o URL)
            </label>
            <input
              id="producto-imagen"
              type="text"
              value={imagen}
              onChange={(evento) => setImagen(evento.target.value)}
              className={CLASE_CAMPO}
              placeholder="/productos/delta-2.svg o https://…/foto.jpg"
            />
          </div>

          <div>
            <label htmlFor="producto-descripcion" className={CLASE_ETIQUETA}>
              Descripción
            </label>
            <textarea
              id="producto-descripcion"
              rows={4}
              value={descripcion}
              onChange={(evento) => setDescripcion(evento.target.value)}
              className={`${CLASE_CAMPO} resize-y`}
              placeholder="Qué es, para qué sirve, datos técnicos…"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-neutral-700">
            <input
              type="checkbox"
              checked={activo}
              onChange={(evento) => setActivo(evento.target.checked)}
              className="size-4 rounded border-neutral-300 accent-eco-600"
            />
            Publicado (visible en la tienda)
          </label>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-neutral-200 px-5 text-sm font-semibold text-neutral-700 transition hover:border-neutral-400 disabled:opacity-40"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-tinta-950 px-5 text-sm font-semibold text-white transition hover:bg-eco-600 disabled:cursor-wait disabled:opacity-70"
          >
            {guardando ? "Guardando…" : producto ? "Guardar cambios" : "Crear producto"}
          </button>
        </div>
      </form>
    </div>
  );
}
