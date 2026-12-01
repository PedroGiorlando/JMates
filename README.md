# JMates — tienda online

Tienda de mates, bombillas y yerbas (Mendoza). Astro (sitio estático) + funciones de Vercel para Mercado Pago y el panel admin.

## Estructura

```
data/            Catálogo, envíos, kit y FAQ (JSON). Fuente única: la usan las páginas y el server.
src/pages/       Home, /catalogo, /producto/[id], /arma-tu-kit, /carrito, /pedido
src/components/  Header, Footer, ProductCard, Logo, Icon
src/scripts/     Carrito del navegador (localStorage) y comportamiento común
public/admin/    Panel admin (/admin): edita data/*.json y sube fotos vía GitHub → redeploy
public/images/   Fotos de productos
api/             create-preference, webhook (Mercado Pago → WhatsApp), admin/*
tests/           node --test (precios que cobra el server)
```

## Desarrollo

```
npm install
npm run dev      # http://localhost:4321  (sin /api: el pago online solo anda en Vercel)
npm test
npm run build
```

## Cómo fluye un pedido

1. El cliente arma el carrito (productos sueltos y/o kits) → `/carrito`.
2. `POST /api/create-preference` recalcula **todos** los precios desde `data/*.json`
   (incluido el descuento del kit) y crea la preferencia de Checkout Pro.
3. Mercado Pago cobra y llama a `/api/webhook` → resumen al WhatsApp del dueño.
4. El cliente vuelve a `/pedido?estado=success|pending|failure`.

## Variables de entorno (Vercel)

Ver `.env.example`. Importante: `GITHUB_BRANCH` tiene que ser la rama de **ese** deploy
(Production → `main`), si no el panel guarda los cambios en otra rama.
