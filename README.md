# Gen-Vyapar — Connected Local Commerce Network

**Tagline:** *Your neighbourhood. Your shops. One network.*  
**Pilot Geography:** Surendranagar, Gujarat, India  
**Demo Storefront:** `/shop/neighbourhood-demo-store`

Gen-Vyapar is a modular-monolith local commerce platform connecting **local customers**, **independent neighbourhood shops**, and **local delivery partners** through one shared PostgreSQL source of truth. Rather than running dark stores or warehouses, it equips existing independent shops with digital storefronts, live inventory management, an online order inbox, and coordinated delivery.

---

## Architecture & Tech Stack

- **Framework:** Next.js 15 (App Router, Server Components, Route Handlers) + TypeScript
- **Styling & Design System:** Tailwind CSS v4, Inter & Manrope fonts, Lucide icons, native `<dialog>` modals, accessible forms & toast notifications
- **Database & ORM:** PostgreSQL + Prisma ORM (`prisma/schema.prisma`) with migrations and integer-paise money storage
- **Authentication & Security:** Signed HttpOnly JWT sessions (`jose`), `bcryptjs` password hashing, Zod request validation, role-based & ownership-verified API guards, login rate limiting, and immutable `AuditLog` entries
- **Testing:** Vitest unit tests + Playwright (`playwright-core` + Google Chrome) end-to-end verification

---

## Demo Accounts (Local Demonstration Only)

Use `/demo` for one-click role switching or `/login` to sign in manually:

| Role | Name | Email | Password | Portal |
| :--- | :--- | :--- | :--- | :--- |
| **Customer** | Aarav Shah | `customer@demo.local` | `Customer@123` | `/customer` |
| **Merchant** | Kiran Patel | `merchant@demo.local` | `Merchant@123` | `/merchant` |
| **Delivery Partner** | Rakesh Parmar | `delivery@demo.local` | `Delivery@123` | `/delivery` |
| **Admin** | Meera Desai | `admin@demo.local` | `Admin@123` | `/admin` |

> **Security note:** Never use these seeded demo credentials in a public production deployment.

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string (`postgresql://USER:PASSWORD@HOST:PORT/DB_NAME?schema=public`) |
| `AUTH_SECRET` | Random 32+ byte secret for signing HttpOnly session JWTs (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_APP_URL` | Public base URL (e.g., `http://localhost:3000` locally or Vercel URL in production) |
| `NEXT_PUBLIC_DEMO_MODE` | `"true"` to enable `/demo` presentation mode |

---

## Local Setup & Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env with your local PostgreSQL DATABASE_URL and AUTH_SECRET

# 3. Generate Prisma client & run PostgreSQL migrations
npx prisma generate
npx prisma migrate deploy

# 4. Seed demo store, 4 users, 6 categories, 28 products, and sample orders
npm run db:seed

# 5. Start development server
npm run dev
```

Visit `http://localhost:3000` (landing page) or `http://localhost:3000/demo` (guided product demo).

---

## Vercel & Managed PostgreSQL Deployment

1. Provision a managed PostgreSQL database (Neon, Supabase, RDS, or Vercel Postgres).
2. Configure `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, and `NEXT_PUBLIC_DEMO_MODE` in Vercel Project Environment Variables.
3. Build command: `npm run build` (runs `prisma generate && next build`).
4. Run migrations against your production database before first launch:
   ```bash
   npx prisma migrate deploy
   ```
5. Optionally seed a staging demo environment with `npm run db:seed` (skip or change passwords for real production launches).

---

## REST API Overview

All private endpoints validate authentication, role permissions, and record ownership server-side.

### Auth & Preferences
- `POST /api/auth/login` — Email/password verification with rate limiting and HttpOnly session cookie
- `POST /api/auth/logout` — Clears session cookie
- `GET /api/auth/session` — Returns authenticated user metadata (without `passwordHash`)
- `PATCH /api/preferences/language` — Persists `EN`, `HI`, or `GU` language cookie and profile preference
- `GET /api/notifications`, `PATCH /api/notifications` — Role-scoped in-app alerts

### Customer & Public Storefront
- `GET /api/shops`, `GET /api/shops/[slug]` — Approved active shops & full storefront data
- `GET /api/products`, `GET /api/products/[id]` — Shared catalogue search, category filter, pagination
- `GET /api/categories` — Active categories with English/Hindi/Gujarati labels
- `GET /api/cart`, `DELETE /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/[id]`, `DELETE /api/cart/items/[id]` — Single-shop cart management
- `GET /api/addresses`, `POST /api/addresses`, `PATCH /api/addresses/[id]`, `DELETE /api/addresses/[id]` — Customer addresses
- `POST /api/orders`, `GET /api/orders`, `GET /api/orders/[id]`, `POST /api/orders/[id]/cancel`, `POST /api/orders/[id]/review` — Transactional checkout with server-side pricing, stock reservation, idempotency key, and order tracking

### Merchant
- `GET /api/merchant/dashboard` — Real DB metrics, low-stock alerts, recent orders, top items
- `GET /api/merchant/orders`, `GET /api/merchant/orders/[id]`, `PATCH /api/merchant/orders/[id]/status` — Order acceptance, rejection with reason (restores stock), preparing, ready for pickup
- `GET /api/merchant/products`, `POST /api/merchant/products`, `PATCH /api/merchant/products/[id]`, `DELETE /api/merchant/products/[id]` — Catalogue management
- `PATCH /api/merchant/inventory/[id]` — Stock adjustment with `InventoryMovement` audit record
- `GET /api/merchant/store`, `PATCH /api/merchant/store` — Store profile, hours, minimum order, and delivery settings

### Delivery Partner
- `GET /api/delivery/dashboard`, `GET /api/delivery/available-orders`, `GET /api/delivery/history`
- `PATCH /api/delivery/availability` — Online/offline toggle
- `POST /api/delivery/orders/[id]/accept` — Atomic claim (prevents double-assignment)
- `POST /api/delivery/orders/[id]/pickup` — Confirm shop pickup
- `POST /api/delivery/orders/[id]/start` — Mark out for delivery
- `POST /api/delivery/orders/[id]/complete` — Verify 4-digit customer confirmation code & complete delivery

### Admin
- `GET /api/admin/dashboard`, `GET /api/admin/orders`, `GET /api/admin/deliveries`
- `GET /api/admin/shops`, `PATCH /api/admin/shops/[id]/status` — Approve/suspend/activate shops (logged to `AuditLog`)
- `GET /api/admin/users`, `PATCH /api/admin/users/[id]/status` — Activate/suspend users (logged to `AuditLog`)
- `GET /api/admin/settings`, `PATCH /api/admin/settings` — Configurable delivery fee & minimum order defaults
- `POST /api/admin/demo/reset` — Restores seeded demo dataset while preserving settings

---

## Verification & Test Results

Run unit tests, type-checking, linting, production build, and Playwright end-to-end verification:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

All verified checks pass:
- **TypeScript (`npx tsc --noEmit`):** 0 errors
- **ESLint (`npm run lint`):** 0 errors
- **Unit Tests (`npm test`):** 7/7 passing (`calculator.test.ts` and `state-machine.test.ts`)
- **Production Build (`npm run build`):** Succeeded cleanly
- **Playwright E2E (`tests/e2e/full-demo-workflow.mjs`):** Passed all 10 end-to-end checks against the live production server + PostgreSQL (landing page & 5 responsive viewports `1440px`–`360px` with zero horizontal overflow, public storefront, unauthenticated/wrong-role guards, invalid login, full Customer → Merchant → Delivery Partner → Customer → Admin lifecycle with duplicate acceptance & wrong OTP code rejection, empty-cart/payment-failure/scheduled-delivery/merchant-reject/out-of-stock checks, and Admin Demo Reset).

---

## Known Limitations (Pilot Demo Scope)

1. **Single Demo Shop & Seeded Participants:** Seeded with 1 demo merchant, 1 demo shop (*Neighbourhood Demo Store*), 1 demo customer, 1 demo delivery partner, and 1 admin. The schema and RBAC layer support multi-merchant expansion without rewrites.
2. **Simulated Payments:** `DEMO_UPI` and `DEMO_ONLINE` simulate gateway success/failure locally and never collect real card/UPI credentials or move real money.
3. **Simulated WhatsApp & AI Previews:** WhatsApp commerce messages and the AI Merchant Assistant use clearly labelled local demo responses rather than paid external APIs.
4. **No Live GPS Map:** Route previews use a clear demo notice when no map provider API key is configured.
5. **Demo Polling:** Live status updates between Customer, Merchant, and Delivery portals use lightweight polling (6–7s) plus manual refresh buttons.

---

## Future Feature Roadmap

1. Multi-shop discovery, geospatial radius filtering, and multi-merchant onboarding workflow.
2. Phone OTP authentication via an Indian SMS/WhatsApp OTP provider.
3. Eligible marketplace payment gateway integration (split settlements, webhook signature verification, automated refunds).
4. Official WhatsApp Business Cloud API notifications & human-confirmed conversational ordering.
5. Multilingual (Gujarati / Hindi / English) AI catalogue onboarding from product photos and voice assistance.
6. Live rider dispatch optimization and turn-by-turn map integration.

See [DEMO_GUIDE.md](./DEMO_GUIDE.md) for the 5–7 minute shopkeeper presentation script.
