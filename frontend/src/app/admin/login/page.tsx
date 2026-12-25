"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Lock } from "lucide-react";

import { iniciarSesion, mensajeError } from "@/lib/api";

export default function LoginAdminPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError("Escribe el usuario y la contraseña.");
      return;
    }
    setEnviando(true);
    try {
      await iniciarSesion(username.trim(), password);
      router.replace("/admin");
    } catch (e) {
      setError(mensajeError(e, "No se ha podido iniciar sesión."));
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 self-start text-sm font-medium text-neutral-600 hover:text-tinta-950"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Volver a la tienda
      </Link>

      <form
        onSubmit={(evento) => void entrar(evento)}
        className="mt-6 rounded-3xl border border-black/5 bg-white p-8"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-tinta-950 text-lima-400">
          <Lock className="size-5" aria-hidden />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-tinta-950">
          Panel de administración
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Entra para gestionar productos y pedidos.
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="usuario" className="mb-1.5 block text-sm font-medium text-neutral-700">
              Usuario
            </label>
            <input
              id="usuario"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(evento) => setUsername(evento.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-tinta-950 outline-none focus:border-eco-600 focus:ring-2 focus:ring-eco-600/20"
              placeholder="admin"
            />
          </div>
          <div>
            <label htmlFor="contrasena" className="mb-1.5 block text-sm font-medium text-neutral-700">
              Contraseña
            </label>
            <input
              id="contrasena"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(evento) => setPassword(evento.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-tinta-950 outline-none focus:border-eco-600 focus:ring-2 focus:ring-eco-600/20"
              placeholder="••••••••"
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="mt-6 flex h-11 w-full items-center justify-center rounded-xl bg-tinta-950 px-5 text-sm font-semibold text-white transition hover:bg-eco-600 disabled:cursor-wait disabled:opacity-70"
        >
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
