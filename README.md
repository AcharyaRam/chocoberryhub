# ChocoBerry Hub

Official website, WhatsApp ordering storefront, and integrated Admin Studio for **ChocoBerry Hub** (Vadodara) — serving handcrafted strawberry, brownie, and fruit desserts open nightly from 10:00 PM to 3:00 AM.

---

## Highlights

### Customer Storefront
- **Interactive 3D Opening (`/`):** Scroll-driven 3D strawberry dip and layered glass showcase built with `Three.js`, `GSAP ScrollTrigger`, and `Lenis`, with automatic static fallbacks for reduced motion, low-memory devices, and slow connections.
- **Live Dessert Catalog (`/desserts`, `/desserts/[slug]`):** Browse the full menu, filter by chocolate flavor, inspect dynamic per-size pricing (`Regular`, `Large`, or custom sizes), and switch chocolate coats with smooth pour transitions.
- **Your Order & WhatsApp Checkout:** Persistent browser cart with live totals, per-product extras, quantity controls, and one-tap formatted WhatsApp order messages.
- **Parties & Visit Info (`/parties`, `/find-us`):** Party enquiry form (event date & guest count → WhatsApp), live IST (`Asia/Kolkata`) open/closed status indicator, Google Maps directions, and direct contact links.
- **SEO & Social Previews:** Dynamic sitemap (`/sitemap.xml`), `robots.txt`, JSON-LD structured menu/store data, and dedicated OpenGraph preview cards for every dessert route.

### Integrated Admin Studio (`/admin`)
- **Authentication & Route Protection:** `scrypt` password hashing, HMAC-SHA256 signed `HttpOnly` session cookies, Next.js `proxy.ts` edge gating, and server-side session checks across `/admin/*` and `/api/admin/*`.
- **Dashboard Overview:** Live catalog counts, store status switcher (`Auto`, `Force Open`, `Closed`), category breakdown, and quick visibility toggles.
- **Products & Variants:** Create, edit, duplicate, reorder, feature, and hide desserts; upload, replace, or delete product and per-chocolate photos.
- **Chocolates, Sizes & Pricing Matrix:** Manage global chocolate options, reusable size tiers, custom option labels, and per-size variant prices.
- **Extras & Add-ons:** Manage global extras and configure product-specific availability and pricing.
- **Site Content & Settings:** Update homepage and Parties copy/images, stall address, opening hours, WhatsApp number, Instagram handle, Maps URL, FSSAI registration, and admin credentials directly from the UI.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js `16.5.3` (App Router, Cache Components, Turbopack) + React `19.3.1` |
| Language | TypeScript `5` |
| Styling | Tailwind CSS `4.3.3` + CSS Modules |
| 3D & Motion | Three.js, GSAP (`ScrollTrigger`), Lenis |
| Database & Media | Native Node.js `node:sqlite` (`DatabaseSync`) + disk/inline image uploads |

---

## Requirements

- **Node.js `24.x`** (or Node `>= 22.14` with built-in `node:sqlite`)
- **npm**

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional for local use):**
   Copy `.env.example` to `.env.local` if you want to customize the initial admin login or session secret:
   ```bash
   cp .env.example .env.local
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   - **Storefront:** `http://localhost:3000`
   - **Admin Studio:** `http://localhost:3000/admin`

### Initial Admin Login
On first startup, `data/chocoberry.db` auto-migrates and seeds the full menu, store settings, and an initial admin user:
- **Email:** `admin@chocoberryhub.com` (or `ADMIN_EMAIL`)
- **Password:** `ChocoBerry@2026` (or `ADMIN_PASSWORD`)

Change both anytime inside **Admin Studio → Store Settings**.

---

## Environment Variables

| Variable | Description | Default / Behavior |
|---|---|---|
| `ADMIN_EMAIL` | Initial seeded admin email | `admin@chocoberryhub.com` |
| `ADMIN_PASSWORD` | Initial seeded admin password | `ChocoBerry@2026` |
| `ADMIN_SESSION_SECRET` | Secret for HMAC-SHA256 session cookies | Auto-generated in DB locally; recommended to set in Vercel |
| `CHOCOBERRY_DATA_DIR` | Optional custom directory for SQLite DB & uploads | `./data` locally, `/tmp/chocoberry-data` on Vercel |

---

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server (supports localhost & LAN origins) |
| `npm run build` | Build production bundle (`next build`) |
| `npm run start` | Serve production build (`next start`) |
| `npm test` | Run automated unit & integration suite (`node --test tests/*.test.ts`) |
| `npm run lint` | Run ESLint checks across the codebase |
| `npm run typecheck` | Generate Next route types and run `tsc --noEmit` |

---

## Deploying to Vercel

1. Connect the GitHub repository in Vercel (`Node.js 24.x` is configured via `engines` in `package.json`).
2. Add `ADMIN_SESSION_SECRET` (and optionally `ADMIN_EMAIL` and `ADMIN_PASSWORD`) under **Project Settings → Environment Variables**.
3. Deploy — `next build` pre-renders all static storefront routes and configures serverless API routes automatically.

> **Persistence Note:** On Vercel without an external database, SQLite runs in `/tmp/chocoberry-data` and image uploads fall back to inline data URLs, meaning the seeded catalog always loads out of the box while admin edits stay scoped to active serverless instances. For permanent cloud-backed runtime edits across deployments, attach an external database and object storage.

### Going Live with a Custom Domain
- Set `siteUrl` in `src/data/site.ts` (e.g. `"https://chocoberryhub.com"`) before production launch to enable search engine indexing (`robots.txt`), canonical `sitemap.xml` URLs, and OpenGraph URLs.
- Update social share cards if names, prices, or photos change using `node tools/studio/share.mjs` while running `npm run dev`.

---

## Project Structure

```text
├── docs/menus/               # Reference printed menu images
├── src/
│   ├── app/
│   │   ├── (site)/           # Public storefront routes (/, /desserts, /desserts/[slug], /parties, /find-us)
│   │   ├── admin/            # Admin Studio UI & login (/admin/*)
│   │   └── api/              # Authenticated Admin API & upload serving endpoints (/api/*)
│   ├── components/           # Storefront UI, 3D opening scene, animations, cart, and visit sections
│   ├── data/                 # Seed menu, brand palette, routes, site switch, and store defaults
│   ├── lib/                  # SQLite database, auth, caching/revalidation, cart, and WhatsApp order logic
│   └── proxy.ts              # Request protection for /admin and /api/admin
├── tests/                    # Automated unit, contrast, security, schema, and integration tests
└── tools/studio/             # Offline render & OpenGraph screenshot utilities
```
