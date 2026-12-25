# Tienda EcoFlow

Tienda pequeña para vender productos EcoFlow: catálogo, carrito, pago con
tarjeta (Stripe) y panel de administración.

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4.
- **Backend:** FastAPI, SQLAlchemy 2, SQLite en local / PostgreSQL en producción.
- **Pagos:** Stripe Checkout (la tarjeta se introduce en la web de Stripe).

## Estructura

```
backend/    API FastAPI: catálogo, pedidos, Stripe, admin
frontend/   Web Next.js: tienda pública y panel /admin
render.yaml Blueprint para publicar el backend en Render
```

## Puesta en marcha en local

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # opcional: en local funciona sin tocar nada
uvicorn app.main:app --reload    # http://127.0.0.1:8000
```

Sin configurar nada, la API crea `backend/tienda.db` (SQLite), siembra 7
productos de ejemplo y crea el admin `admin` / `admin`.
La documentación interactiva de la API está en http://127.0.0.1:8000/docs.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                      # http://localhost:3000
```

El frontend reenvía todo `/api/*` al backend (`API_URL`, por defecto
`http://127.0.0.1:8000/api`).

### 3. Panel de administración

Entra en http://localhost:3000/admin con `admin` / `admin`.
Antes de publicar, cambia `ADMIN_USERNAME` y `ADMIN_PASSWORD` en
`backend/.env` (o en las variables de entorno del servidor).

Desde el panel se pueden crear, editar, ocultar y borrar productos, ver los
pedidos y cambiar su estado (`pendiente`, `pagado`, `enviado`, `entregado`,
`cancelado`).

## Pagos con Stripe

Sin claves de Stripe la tienda funciona, pero el botón «Pagar con tarjeta»
responde que el pago no está configurado.

1. Crea una cuenta en https://dashboard.stripe.com y copia la clave secreta
   (`sk_test_...` para probar, `sk_live_...` para cobrar de verdad).
2. Ponla en `STRIPE_SECRET_KEY` (en `backend/.env` o en Render).
3. Webhook (recomendado en producción): en
   https://dashboard.stripe.com/webhooks crea un endpoint que apunte a
   `https://TU-BACKEND/api/pedidos/webhook` con el evento
   `checkout.session.completed` y copia su secreto (`whsec_...`) en
   `STRIPE_WEBHOOK_SECRET`.
4. En local, para probar el webhook con la CLI de Stripe:

   ```bash
   stripe listen --forward-to http://127.0.0.1:8000/api/pedidos/webhook
   ```

La página `/gracias` también confirma el pago preguntando directamente a
Stripe, así que un pedido pagado se marca como pagado aunque el webhook no
haya llegado todavía.

Para probar una tarjeta en modo test usa `4242 4242 4242 4242` con cualquier
fecha futura y cualquier CVC.

## Envío y precios

- Los precios se guardan en **céntimos** de euro, con IVA incluido.
- Envío: 4,90 € y gratis a partir de 499 € (`ENVIO_CENTS` y
  `ENVIO_GRATIS_DESDE_CENTS` en `backend/.env`). El importe final del pedido
  lo calcula siempre el backend con los precios de la base de datos.
- Los 7 productos que vienen al principio son de ejemplo: cambia sus precios,
  textos, stock e imágenes desde `/admin` antes de vender.

## Publicar en producción

### Backend en Render

1. Sube el repositorio a GitHub.
2. En Render: **New → Blueprint**, elige el repositorio. Render lee
   `render.yaml` y pide los secretos:
   - `DATABASE_URL`: cadena de PostgreSQL (por ejemplo, Supabase).
   - `ADMIN_PASSWORD`: contraseña del admin.
   - `FRONTEND_URL`: URL pública del frontend (por ejemplo,
     `https://tu-tienda.vercel.app`).
   - `CORS_ORIGINS`: la misma URL del frontend.
   - `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET`.
3. Cuando termine, apunta la URL del servicio (por ejemplo,
   `https://ecoflow-tienda-backend.onrender.com`) y crea el webhook de Stripe
   con `https://ecoflow-tienda-backend.onrender.com/api/pedidos/webhook`.

### Frontend en Vercel

1. En Vercel importa el repositorio y pon `frontend` como directorio raíz.
2. Define la variable `API_URL` con la URL del backend más `/api`:
   `https://ecoflow-tienda-backend.onrender.com/api`.
3. Publica. Vercel instala, construye y sirve la web.

## Variables de entorno del backend

| Variable | Para qué sirve | Valor por defecto |
| --- | --- | --- |
| `SECRET_KEY` | Firma la sesión del admin | Clave de desarrollo (definir en producción) |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Acceso al panel | `admin` / `admin` |
| `DATABASE_URL` | Base de datos | SQLite en `backend/tienda.db` |
| `FRONTEND_URL` | Enlaces de vuelta de Stripe | `http://localhost:3000` |
| `CORS_ORIGINS` | Orígenes permitidos | `http://localhost:3000` |
| `STRIPE_SECRET_KEY` | Cobrar con tarjeta | Vacío |
| `STRIPE_WEBHOOK_SECRET` | Verificar los avisos de Stripe | Vacío |
| `ENVIO_CENTS` / `ENVIO_GRATIS_DESDE_CENTS` | Gastos de envío | `490` / `49900` |
