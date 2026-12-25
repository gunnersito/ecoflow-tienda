import type { NextConfig } from "next";

// Destino del proxy /api. La variable incluye el prefijo /api del backend (por
// ejemplo https://ecoflow-tienda-backend.onrender.com/api). Se quitan las
// barras finales para que el rewrite no genere rutas con //.
const API_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // La carpeta del proyecto como raíz: si el repositorio vive dentro de otro
  // con su propio package-lock.json, Next no debe subir a buscar la raíz.
  turbopack: { root: import.meta.dirname },

  // El navegador habla siempre con este mismo origen: todo /api/* se reenvía a
  // la API real desde el servidor de Next. Así la sesión del admin es
  // same-origin y no depende de CORS ni de cookies de terceros.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/:path*` }];
  },

  // Permite que el navegador del preview (u otro host de desarrollo) cargue los
  // recursos del dev server, sin fijar el host en el código.
  allowedDevOrigins: (process.env.ALLOWED_DEV_ORIGINS ?? "")
    .split(",")
    .map((origen) => origen.trim())
    .filter(Boolean),
};

export default nextConfig;
