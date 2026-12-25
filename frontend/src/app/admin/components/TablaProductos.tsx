"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";

import { formatearPrecio } from "@/lib/formato";
import type { Producto } from "@/lib/tipos";

type Props = {
  productos: Producto[];
  onNuevo: () => void;
  onEditar: (producto: Producto) => void;
  onEliminar: (producto: Producto) => void;
  eliminandoId: number | null;
};

export default function TablaProductos({
  productos,
  onNuevo,
  onEditar,
  onEliminar,
  eliminandoId,
}: Props) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-neutral-500">
          {productos.length} {productos.length === 1 ? "producto" : "productos"} en la tienda
        </p>
        <button
          type="button"
          onClick={onNuevo}
          className="inline-flex items-center gap-2 rounded-xl bg-tinta-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-eco-600"
        >
          <Plus className="size-4" aria-hidden />
          Nuevo producto
        </button>
      </div>

      {productos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
          No hay productos. Pulsa «Nuevo producto» para crear el primero.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-black/5 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-neutral-50 text-xs tracking-wider text-neutral-500 uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Producto</th>
                <th className="px-4 py-3 font-semibold">Categoría</th>
                <th className="px-4 py-3 text-right font-semibold">Precio</th>
                <th className="px-4 py-3 text-right font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 align-middle">
              {productos.map((producto) => (
                <tr key={producto.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100">
                        {producto.imagen ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={producto.imagen}
                            alt=""
                            className="size-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span className="text-[10px] text-neutral-400">—</span>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium text-tinta-950">{producto.nombre}</span>
                        <span className="block text-xs text-neutral-500">/{producto.slug}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-neutral-700">
                    {producto.categoria}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <span className="block font-semibold text-tinta-950">
                      {formatearPrecio(producto.precio_cents)}
                    </span>
                    {producto.precio_anterior_cents !== null &&
                      producto.precio_anterior_cents > producto.precio_cents && (
                        <span className="block text-xs text-neutral-400 line-through">
                          {formatearPrecio(producto.precio_anterior_cents)}
                        </span>
                      )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {producto.stock === 0 ? (
                      <span className="font-semibold text-red-600">Agotado</span>
                    ) : (
                      <span className="font-medium text-tinta-950">{producto.stock}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        producto.activo
                          ? "bg-eco-100 text-eco-700"
                          : "bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {producto.activo ? "Publicado" : "Oculto"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEditar(producto)}
                        className="flex size-9 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-tinta-950"
                        aria-label={`Editar ${producto.nombre}`}
                        title="Editar"
                      >
                        <Pencil className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEliminar(producto)}
                        disabled={eliminandoId === producto.id}
                        className="flex size-9 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                        aria-label={`Eliminar ${producto.nombre}`}
                        title="Eliminar"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
