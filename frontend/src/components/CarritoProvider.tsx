"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import type { Producto } from "@/lib/tipos";

const CLAVE_ALMACEN = "ecoflow-tienda-carrito";

export type LineaCarrito = {
  producto: Producto;
  cantidad: number;
};

type CarritoContexto = {
  lineas: LineaCarrito[];
  /** Total de unidades en el carrito (para el contador de la cabecera). */
  cantidadTotal: number;
  subtotalCents: number;
  /** False hasta que se ha leído el carrito guardado en el navegador. */
  listo: boolean;
  agregar: (producto: Producto, cantidad?: number) => void;
  cambiarCantidad: (productoId: number, cantidad: number) => void;
  quitar: (productoId: number) => void;
  vaciar: () => void;
};

const Contexto = createContext<CarritoContexto | null>(null);

function leerCarritoGuardado(): LineaCarrito[] {
  try {
    const bruto = localStorage.getItem(CLAVE_ALMACEN);
    if (!bruto) return [];
    const datos: unknown = JSON.parse(bruto);
    if (!Array.isArray(datos)) return [];
    // Se comprueba la forma por si el contenido guardado está roto o es viejo.
    return datos.filter(
      (linea): linea is LineaCarrito =>
        typeof linea === "object" &&
        linea !== null &&
        typeof (linea as LineaCarrito).cantidad === "number" &&
        (linea as LineaCarrito).cantidad > 0 &&
        typeof (linea as LineaCarrito).producto === "object" &&
        (linea as LineaCarrito).producto !== null &&
        typeof (linea as LineaCarrito).producto.id === "number",
    );
  } catch {
    return [];
  }
}

export function CarritoProvider({ children }: { children: React.ReactNode }) {
  const [lineas, setLineas] = useState<LineaCarrito[]>([]);
  const [listo, setListo] = useState(false);

  // Al abrir la web se recupera el carrito guardado en el navegador.
  useEffect(() => {
    // localStorage solo existe en el navegador: se lee al montar, no al pintar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLineas(leerCarritoGuardado());
    setListo(true);
  }, []);

  // Cada cambio se guarda para no perder el carrito al recargar la página.
  useEffect(() => {
    if (!listo) return;
    try {
      localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(lineas));
    } catch {
      // Si el navegador no deja guardar (modo privado lleno), el carrito sigue
      // funcionando mientras la página esté abierta.
    }
  }, [lineas, listo]);

  const agregar = useCallback((producto: Producto, cantidad = 1) => {
    if (producto.stock <= 0 || cantidad <= 0) return;
    setLineas((actuales) => {
      const existente = actuales.find((linea) => linea.producto.id === producto.id);
      if (existente) {
        const nuevaCantidad = Math.min(producto.stock, existente.cantidad + cantidad);
        return actuales.map((linea) =>
          linea.producto.id === producto.id
            ? { producto, cantidad: nuevaCantidad }
            : linea,
        );
      }
      return [...actuales, { producto, cantidad: Math.min(producto.stock, cantidad) }];
    });
  }, []);

  const cambiarCantidad = useCallback((productoId: number, cantidad: number) => {
    setLineas((actuales) =>
      actuales.map((linea) =>
        linea.producto.id === productoId
          ? {
              ...linea,
              cantidad: Math.max(1, Math.min(Math.max(1, linea.producto.stock), Math.floor(cantidad))),
            }
          : linea,
      ),
    );
  }, []);

  const quitar = useCallback((productoId: number) => {
    setLineas((actuales) => actuales.filter((linea) => linea.producto.id !== productoId));
  }, []);

  const vaciar = useCallback(() => setLineas([]), []);

  const valor = useMemo<CarritoContexto>(() => {
    const cantidadTotal = lineas.reduce((total, linea) => total + linea.cantidad, 0);
    const subtotalCents = lineas.reduce(
      (total, linea) => total + linea.producto.precio_cents * linea.cantidad,
      0,
    );
    return { lineas, cantidadTotal, subtotalCents, listo, agregar, cambiarCantidad, quitar, vaciar };
  }, [lineas, listo, agregar, cambiarCantidad, quitar, vaciar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCarrito(): CarritoContexto {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("useCarrito debe usarse dentro de <CarritoProvider>.");
  }
  return contexto;
}
