const formateadorEuro = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

const formateadorFecha = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** 89900 -> "899,00 €" */
export function formatearPrecio(cents: number): string {
  return formateadorEuro.format(cents / 100);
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
 * Convierte un precio escrito en euros ("1.049,00" o "1049" o "1049.5") a
 * céntimos. Devuelve null si el texto no es un número válido.
 */
export function eurosACentimos(texto: string): number | null {
  let limpio = texto.trim().replace(/\s|€/g, "");
  if (!limpio) return null;
  // Formato español: punto para los miles y coma para los decimales.
  if (limpio.includes(",")) {
    limpio = limpio.replace(/\./g, "").replace(",", ".");
  }
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null;
  return Math.round(Number(limpio) * 100);
}

/** 89900 -> "899" (o "899,50" si tiene céntimos), para los campos del admin. */
export function centimosAEuros(cents: number | null): string {
  if (cents === null) return "";
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace(".", ",");
}
