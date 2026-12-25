import { Suspense } from "react";

import GraciasCliente from "./GraciasCliente";

export const metadata = {
  title: "Gracias por tu compra",
};

export default function GraciasPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-24 text-center text-sm text-neutral-500 sm:px-6">
          Confirmando tu pedido…
        </div>
      }
    >
      <GraciasCliente />
    </Suspense>
  );
}
