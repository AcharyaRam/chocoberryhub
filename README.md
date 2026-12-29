# ChocoBerry Hub

Website, ordering storefront, and integrated Admin Studio for **ChocoBerry Hub** (Vadodara) — serving fresh strawberry, brownie, and fruit desserts with customizable chocolate options, sizes, extras, and WhatsApp ordering.

## Features

### Customer Storefront
- **Interactive Opening & 3D Showcase:** Scroll-driven strawberry & layered glass 3D scene (`Three.js` + `GSAP` + `Lenis`) with automatic light/reduced-motion fallbacks.
- **Desserts & Live Catalog (`/`, `/desserts`, `/desserts/[slug]`):** Browse featured and full menu items, filter by chocolate flavor, inspect dynamic prices across sizes, and switch chocolate pours smoothly.
- **Cart & WhatsApp Ordering:** Persistent browser cart with live pricing, item quantity limits, and one-tap formatted WhatsApp order messages.
- **Parties & Visit Info (`/parties`, `/find-us`):** Party order enquiry form (date + headcount → WhatsApp), live opening-hours countdown in IST (`Asia/Kolkata`), Google Maps directions, and direct maker phone links.

### Integrated Admin Studio (`/admin`)
- **Authentication & Security:** `scrypt` password hashing, HMAC-SHA256 signed `HttpOnly` session cookies, Next.js `proxy.ts` route protection, and server-side session checks on all `/admin` pages and `/api/admin/*` routes.
- **Dashboard Overview:** Live catalog statistics, availability status, category breakdown, and quick toggle controls.
- **Product Management:** Create, edit, duplicate, reorder, hide/show, and feature products; upload, replace, and remove product or per-chocolate images.
- **Flexible Variants, Sizes & Pricing:** Manage global chocolate flavors (Milk, Dark, White, Double, Triple, or custom flavors), reusable sizes (Regular, Large, or custom), per-size pricing matrices, custom display labels, and custom product-specific options.
- **Extras & Add-ons:** Create/manage global extras and assign them selectively to individual products with per-product pricing.
- **Website Content & Store Settings:** Edit homepage copy/images, Parties page copy/images, store address, opening hours, availability override (`Auto`, `Force Open`, `Closed`), WhatsApp contact, Instagram/Maps links, FSSAI number, and admin credentials.

## Tech Stack
- **Framework:** Next.js `16.5.3` (App Router, Cache Components, Turbopack) + React `19.3.1`
- **Styling:** Tailwind CSS `4.3.3` + CSS Modules
- **3D & Motion:** Three.js, GSAP, Lenis
- **Database & Storage:** Built-in Node.js `node:sqlite` (`DatabaseSync`), auto-seeded from [`src/data/menu.ts`](src/data/menu.ts) and [`src/data/stall.ts`](src/data/stall.ts), with local disk uploads in `data/uploads/` (or `/tmp` + inline data URLs on Vercel)

## Requirements
- **Node.js `24.x`** (or Node `>= 22.14` with native `node:sqlite`)

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open the app:**
   - Storefront: `http://localhost:3000`
   - Admin Studio: `http://localhost:3000/admin`

### Default Admin Sign-In (Local / Initial Seed)
On first run, the SQLite database (`data/chocoberry.db`) seeds an admin account from environment variables or default local credentials:
- **Email:** `admin@chocoberryhub.com` (or `ADMIN_EMAIL`)
- **Password:** `ChocoBerry@2026` (or `ADMIN_PASSWORD`)

Update your email and password anytime inside **Admin Studio → Store Settings**.

## Environment Variables
See [`.env.example`](.env.example):
- `ADMIN_EMAIL` — Initial seeded admin email
- `ADMIN_PASSWORD` — Initial seeded admin password
- `ADMIN_SESSION_SECRET` — Long random secret used to sign admin session cookies (recommended in production/Vercel)

## Available Scripts
- `npm run dev` — Run Next.js dev server
- `npm run build` — Create production build
- `npm run start` — Start production server
- `npm test` — Run test suite (`node --test tests/*.test.ts`)
- `npm run lint` — Run ESLint
- `npm run typecheck` — Generate Next types and run `tsc --noEmit`

## Deploying to Vercel
1. Import the GitHub repository in Vercel (Node.js `24.x` is configured via `engines` in `package.json`).
2. Add `ADMIN_SESSION_SECRET` (and optionally `ADMIN_EMAIL` / `ADMIN_PASSWORD`) in **Project Settings → Environment Variables**.
3. **Note on Serverless Persistence:** Without an external database, SQLite runs in `/tmp` on Vercel; the seeded catalog always loads, while runtime edits made in `/admin` apply within active serverless instances and reset on cold starts or redeploys. For permanent cloud persistence on Vercel, connect an external database and object storage (such as Supabase).

## Project Structure
- `src/app/(site)/` — Public storefront pages (`/`, `/desserts`, `/desserts/[slug]`, `/parties`, `/find-us`)
- `src/app/admin/` — Admin Studio UI and login
- `src/app/api/` — Authenticated Admin CRUD/upload routes and upload serving endpoint
- `src/components/` — Storefront UI, 3D opening scene, animations, and cart components
- `src/data/` — Default menu, store metadata, palette, and site config
- `src/lib/` — SQLite database, auth, caching/revalidation, cart, and WhatsApp order helpers
- `tests/` — Automated unit and integration tests
