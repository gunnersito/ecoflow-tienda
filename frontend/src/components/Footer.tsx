import Link from "next/link";
import { Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-black/5 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-tinta-950 text-lima-400">
            <Zap className="size-4" strokeWidth={2.5} aria-hidden />
          </span>
          <div>
            <p className="text-sm font-bold tracking-[0.18em] text-tinta-950">ECOFLOW · TIENDA</p>
            <p className="text-xs text-neutral-500">
              Energía portátil para casa, viajes y acampada.
            </p>
          </div>
        </div>

        <div className="text-xs leading-relaxed text-neutral-500 sm:text-right">
          <p>Precios con impuestos incluidos. Gastos de envío calculados en el carrito.</p>
          <p className="mt-1">
            Pago seguro con Stripe ·{" "}
            <Link href="/admin" className="font-medium text-neutral-700 underline-offset-2 hover:underline">
              Acceso administración
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
