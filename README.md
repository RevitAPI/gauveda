# Gauveda — Storefront & Admin

E-commerce website for **Gauveda Enterprises** — A2 Bilona Ghee and Panchagavya crafts.
_Pure by Nature • Sacred by Tradition._

> **Current phase: 2A — Ordering with Cash on Delivery.** Catalog, OTP login, wishlist and
> enquiries (Phase 1) plus cart, checkout, addresses, COD orders, coupons, order tracking and
> invoices. Payment gateway and Shiprocket are parked for Phase 2B.
> See [docs/ROADMAP.md](docs/ROADMAP.md).

## Tech stack

| Layer      | Choice                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------- |
| Framework  | Next.js 15 (App Router, Server Components, Server Actions)                                   |
| Language   | TypeScript (strict)                                                                          |
| Database   | PostgreSQL + Prisma ORM                                                                      |
| Styling    | Tailwind CSS v4                                                                              |
| Validation | Zod (every server action / API input)                                                        |
| Auth       | OTP (customers), email + bcrypt password (admins), JWT sessions in httpOnly cookies (`jose`) |
| Tooling    | ESLint, Prettier, Husky + lint-staged, GitHub Actions CI                                     |

## Getting started

**Prerequisites:** Node.js ≥ 20.9 (see `.nvmrc`) and a PostgreSQL database.

```bash
npm install
cp .env.example .env          # then set DATABASE_URL and AUTH_SECRET
npm run db:deploy             # apply migrations
npm run db:seed               # categories, products, banners, pages, admin user
npm run dev                   # http://localhost:3000
```

- **Storefront:** http://localhost:3000
- **Admin panel:** http://localhost:3000/admin — log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`
  (change the password before going live).
- **Customer login (Phase 1):** any valid Indian mobile number or email, OTP = `STATIC_OTP`
  (default `123456`). No SMS/email is sent until a provider is connected in Phase 2.

## Scripts

| Script                            | Purpose                                                    |
| --------------------------------- | ---------------------------------------------------------- |
| `npm run dev`                     | Start the dev server                                       |
| `npm run build`                   | Generate Prisma client and build for production            |
| `npm start`                       | Run the production build                                   |
| `npm run lint` / `lint:fix`       | ESLint                                                     |
| `npm run typecheck`               | TypeScript, no emit                                        |
| `npm test`                        | Unit tests (Vitest) — pricing, tax, coupons, order rules   |
| `npm run format` / `format:check` | Prettier                                                   |
| `npm run db:migrate`              | Create a new migration after editing `schema.prisma` (dev) |
| `npm run db:deploy`               | Apply pending migrations (CI / production)                 |
| `npm run db:seed`                 | Seed data (idempotent — safe to re-run)                    |
| `npm run db:studio`               | Browse the database in Prisma Studio                       |

## Project structure

```
prisma/
  schema.prisma          Data model (money stored as integer paise)
  migrations/            Versioned SQL migrations — commit these
  seed.ts                Seed data from the brand blueprint
src/
  app/
    (store)/             Public storefront (home, shop, product, account, login, policies…)
    admin/login          Admin sign-in
    admin/(panel)/       Admin panel (dashboard, products, categories, enquiries, customers,
                         banners, testimonials, pages, settings)
    api/admin/uploads    Admin image upload endpoint
    media/[...path]      Serves uploaded images
    sitemap.ts, robots.ts
  components/
    ui/                  Design-system primitives (Button, form controls, Badge…)
    store/               Storefront components
    admin/               Admin components
  config/site.ts         Static brand config
  lib/                   Framework-agnostic helpers + Zod schemas (validations/)
  server/                Server-only code — never imported by client components
    auth/                Sessions (JWT cookies), OTP provider abstraction
    actions/             Server Actions (storefront + admin/*)
    queries/             Read-side data access
    db.ts                Prisma client singleton
    storage.ts           Upload storage (local disk; swap for S3/Cloudinary)
  middleware.ts          Route guard for /account and /admin
```

### Conventions

- **Server/client boundary:** anything touching the DB or secrets lives in `src/server/` and imports
  `server-only`.
- **Every mutation** is a Server Action that (1) re-checks the session (`requireUser` /
  `requireAdmin`), (2) validates input with Zod, (3) returns an `ActionState`.
- **Pricing rules** (GST, coupons, delivery, COD fee) live in one pure module,
  `src/lib/pricing.ts`, shared by cart, checkout and order placement and covered by unit tests.
- **Orders** snapshot prices, tax and address at placement. Stock is reserved inside the order
  transaction and restored on cancellation. Status changes follow `src/lib/orders.ts`.
- **Payments** go through `src/server/payments.ts`; adding Razorpay/PhonePe means adding an
  online provider there — checkout and order code don't change.
- **Money** is always integer paise in the DB and code; convert only at the UI edge
  (`formatPrice`, `rupeesToPaise`).
- **Store-wide business rules** (GST, free-delivery threshold, COD, returns, show-prices-to-guests)
  live in the single-row `StoreSettings` table and are editable in **Admin → Settings**.
- Admin-editable long text (descriptions, pages, return policy) uses a small, XSS-safe Markdown
  subset rendered by `components/markdown.tsx`.

## Security notes

- Customer and admin sessions use separate cookies; an admin role is re-verified against the
  database on every request.
- OTPs are generated by the app, stored as HMAC hashes, expire in 10 minutes and allow 5 attempts.
  In production they are delivered by SMS through 2Factor.in (`OTP_PROVIDER=2factor`,
  `src/server/auth/twofactor.ts`); the API key is never logged. Sends are limited per number
  (30 s cooldown, 5 per 15 min) and per client IP (10 per hour) to prevent SMS abuse.
- Uploads are validated by magic bytes (JPG/PNG/WebP/AVIF only, 5 MB max); SVG uploads are rejected.
- Enquiry form has a honeypot and per-phone rate limit.
- Security headers are set in `next.config.ts`.

## Deployment checklist

1. Set production env vars (`DATABASE_URL`, a strong random `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`).
2. `npm run db:deploy` then `npm run db:seed` (first deploy only).
3. Log in to `/admin`, **change the admin password**, and update Settings (GSTIN, FSSAI, prices).
4. For serverless hosting (e.g. Vercel), move uploads from local disk to object storage
   (`src/server/storage.ts`).
5. Replace the static OTP with a real SMS/email provider before public launch.
