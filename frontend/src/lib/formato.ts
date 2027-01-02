const formateadorDolar = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const formateadorFecha = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** 89900 -> "$899.00" */
export function formatearPrecio(cents: number): string {
  return formateadorDolar.format(cents / 100);
}

/** Fecha ISO -> "25 dic 2026, 10:30" */
export function formatearFecha(iso: string): string {
  return formateadorFecha.format(new Date(iso));
}

/** "EcoFlow DELTA 2" -> "ecoflow-delta-2" (para el slug de la URL). */
export function crearSlug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/**
 * Convierte un precio escrito en dólares ("1,049.00" o "899.50" o "899") a
 * céntimos. Devuelve null si el texto no es un número válido.
 */
export function dolaresACentimos(texto: string): number | null {
  let limpio = texto.trim().replace(/[\s$]/g, "");
  if (!limpio) return null;
  if (limpio.includes(",") && limpio.includes(".")) {
    // Formato con coma para los miles y punto para los decimales: 1,049.00.
    limpio = limpio.replace(/,/g, "");
  } else if (limpio.includes(",")) {
    // Coma decimal (formato español): 899,50.
    limpio = limpio.replace(",", ".");
  }
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null;
  return Math.round(Number(limpio) * 100);
}

/** 89900 -> "899" (o "899.50" si tiene céntimos), para los campos del admin. */
export function centimosADolares(cents: number | null): string {
  if (cents === null) return "";
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}
