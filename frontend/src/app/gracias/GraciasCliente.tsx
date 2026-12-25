"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

import { useCarrito } from "@/components/CarritoProvider";
import { confirmarPedido, mensajeError, obtenerPedidoPorSesion } from "@/lib/api";
import { formatearPrecio } from "@/lib/formato";
import type { Pedido } from "@/lib/tipos";

export default function GraciasCliente() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { vaciar, listo } = useCarrito();

  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const carritoVaciado = useRef(false);

  // La compra está hecha: se vacía el carrito guardado en el navegador.
  useEffect(() => {
    if (listo && !carritoVaciado.current) {
      carritoVaciado.current = true;
      vaciar();
    }
  }, [listo, vaciar]);

  useEffect(() => {
    let activo = true;

    async function confirmar() {
      if (!sessionId) {
        setError("Falta el identificador del pago.");
        setCargando(false);
        return;
      }
      try {
        const datos = await confirmarPedido(sessionId);
        if (activo) setPedido(datos);
      } catch (e) {
        // Si no se puede confirmar contra Stripe, al menos se intenta mostrar
        // el pedido que guardó la tienda.
        try {
          const datos = await obtenerPedidoPorSesion(sessionId);
          if (activo) setPedido(datos);
        } catch {
          if (activo) setError(mensajeError(e, "No se ha podido confirmar el pedido."));
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    void confirmar();
    return () => {
      activo = false;
    };
  }, [sessionId]);

  if (cargando) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center text-sm text-neutral-500 sm:px-6">
        Confirmando tu pedido…
      </div>
    );
  }

  if (error || !pedido) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <XCircle className="size-8" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-tinta-950">
          No se ha podido confirmar el pedido
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          {error ?? "No hay ningún pedido con esa sesión de pago."} Si ya has
          pagado, escríbenos y lo revisamos.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-tinta-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-eco-600"
        >
          Volver a la tienda
        </Link>
      </div>
    );
  }

  const pagado = pedido.estado !== "pendiente" && pedido.estado !== "cancelado";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-black/5 bg-white p-6 sm:p-10">
        <span
          className={`mx-auto flex size-16 items-center justify-center rounded-2xl ${
            pagado ? "bg-eco-50 text-eco-700" : "bg-amber-50 text-amber-600"
          }`}
        >
          {pagado ? (
            <CheckCircle2 className="size-8" aria-hidden />
          ) : (
            <Clock className="size-8" aria-hidden />
          )}
        </span>

        <h1 className="mt-6 text-center text-3xl font-bold tracking-tight text-tinta-950">
          {pagado ? "¡Gracias por tu compra!" : "Pedido recibido"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-center text-sm leading-relaxed text-neutral-600">
          {pagado
            ? "Hemos recibido tu pago. Te escribiremos al correo con el seguimiento del envío."
            : "Estamos esperando la confirmación del pago de Stripe. Si ya has pagado, el pedido pasará a pagado en unos minutos."}
        </p>

        <div className="mt-8 rounded-2xl bg-neutral-50 p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-tinta-950">Pedido nº {pedido.id}</span>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                pagado ? "bg-eco-100 text-eco-700" : "bg-amber-100 text-amber-700"
              }`}
            >
              {pagado ? "Pagado" : "Pendiente de pago"}
            </span>
          </div>

          <ul className="mt-4 space-y-2 border-t border-black/5 pt-4 text-sm">
            {pedido.lineas.map((linea) => (
              <li key={linea.id} className="flex justify-between gap-3">
                <span className="text-neutral-700">
                  {linea.cantidad} × {linea.nombre}
                </span>
                <span className="font-medium text-tinta-950">
                  {formatearPrecio(linea.precio_cents * linea.cantidad)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-black/5 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-600">Subtotal</dt>
              <dd className="text-tinta-950">{formatearPrecio(pedido.subtotal_cents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-600">Envío</dt>
              <dd className="text-tinta-950">
                {pedido.envio_cents === 0 ? "Gratis" : formatearPrecio(pedido.envio_cents)}
              </dd>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold">
              <dt className="text-tinta-950">Total</dt>
              <dd className="text-tinta-950">{formatearPrecio(pedido.total_cents)}</dd>
            </div>
          </dl>

          {pedido.cliente_email && (
            <p className="mt-4 border-t border-black/5 pt-4 text-xs text-neutral-500">
              Correo de contacto: <span className="font-medium text-neutral-700">{pedido.cliente_email}</span>
            </p>
          )}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-tinta-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-eco-600"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    </div>
  );
}
