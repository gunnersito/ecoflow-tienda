"use client";

import { Inbox } from "lucide-react";

import { formatearFecha, formatearPrecio } from "@/lib/formato";
import { ESTADOS_PEDIDO, type EstadoPedido, type Pedido } from "@/lib/tipos";

const COLOR_ESTADO: Record<EstadoPedido, string> = {
  pendiente: "border-amber-200 bg-amber-50 text-amber-700",
  pagado: "border-eco-200 bg-eco-50 text-eco-700",
  enviado: "border-sky-200 bg-sky-50 text-sky-700",
  entregado: "border-neutral-200 bg-neutral-100 text-neutral-700",
  cancelado: "border-red-200 bg-red-50 text-red-700",
};

type Props = {
  pedidos: Pedido[];
  onCambiarEstado: (pedidoId: number, estado: EstadoPedido) => void;
  actualizandoId: number | null;
};

export default function TablaPedidos({ pedidos, onCambiarEstado, actualizandoId }: Props) {
  if (pedidos.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-400">
          <Inbox className="size-5" aria-hidden />
        </span>
        <p className="mt-4 text-sm font-semibold text-tinta-950">Todavía no hay pedidos</p>
        <p className="mt-1 text-sm text-neutral-500">
          Cuando un cliente pague, el pedido aparecerá aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-black/5 bg-white">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-neutral-50 text-xs tracking-wider text-neutral-500 uppercase">
          <tr>
            <th className="px-4 py-3 font-semibold">Pedido</th>
            <th className="px-4 py-3 font-semibold">Cliente</th>
            <th className="px-4 py-3 font-semibold">Artículos</th>
            <th className="px-4 py-3 text-right font-semibold">Total</th>
            <th className="px-4 py-3 font-semibold">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/5 align-top">
          {pedidos.map((pedido) => (
            <tr key={pedido.id}>
              <td className="px-4 py-3 whitespace-nowrap">
                <span className="block font-semibold text-tinta-950">#{pedido.id}</span>
                <span className="block text-xs text-neutral-500">
                  {formatearFecha(pedido.creado_en)}
                </span>
              </td>
              <td className="px-4 py-3">
                {pedido.cliente_nombre || pedido.cliente_email ? (
                  <>
                    {pedido.cliente_nombre && (
                      <span className="block font-medium text-tinta-950">
                        {pedido.cliente_nombre}
                      </span>
                    )}
                    {pedido.cliente_email && (
                      <span className="block text-xs break-all text-neutral-500">
                        {pedido.cliente_email}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-neutral-400">—</span>
                )}
              </td>
              <td className="px-4 py-3">
                <ul className="space-y-0.5 text-neutral-700">
                  {pedido.lineas.map((linea) => (
                    <li key={linea.id} className="whitespace-nowrap">
                      <span className="font-medium">{linea.cantidad} ×</span> {linea.nombre}
                    </li>
                  ))}
                </ul>
              </td>
              <td className="px-4 py-3 text-right font-semibold whitespace-nowrap text-tinta-950">
                {formatearPrecio(pedido.total_cents)}
              </td>
              <td className="px-4 py-3">
                <select
                  value={pedido.estado}
                  onChange={(evento) =>
                    onCambiarEstado(pedido.id, evento.target.value as EstadoPedido)
                  }
                  disabled={actualizandoId === pedido.id}
                  aria-label={`Estado del pedido ${pedido.id}`}
                  className={`w-36 rounded-lg border px-2.5 py-1.5 text-xs font-semibold capitalize outline-none focus:ring-2 focus:ring-eco-600/20 disabled:opacity-60 ${COLOR_ESTADO[pedido.estado]}`}
                >
                  {ESTADOS_PEDIDO.map((estado) => (
                    <option key={estado} value={estado} className="bg-white text-tinta-950">
                      {estado}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
