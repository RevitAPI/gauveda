# Gauveda — Product Roadmap

Brand: **Gauveda Enterprises** · "Pure by Nature • Sacred by Tradition"
Stack: Next.js (App Router, TypeScript) · PostgreSQL · Prisma · Tailwind CSS

---

## Phase 1 — Digital Catalog + Accounts + Admin (current)

Goal: a live, SEO-friendly storefront where customers browse products, see prices and
details, log in, save favourites and send enquiries. **No online ordering or payment yet.**

### Storefront

- Announcement bar, header with menu/search, mobile nav, footer (all driven by admin settings)
- Home: hero banners (admin-managed), value pillars, shop-by-category, featured products,
  Bilona process story, "Sun-Dried & Sacredly Crafted" story, testimonials, quality badges
- Shop page: category filter, search, sort (featured / price / newest)
- Product page: gallery, variants (250g / 500g / 1L, pack of 6 / 12…), price, MRP, discount %,
  tax note (inclusive / exclusive of GST — admin setting), highlights, ingredients, usage,
  shipping & return info (from admin settings), related products, JSON-LD for SEO
- "Enquire on WhatsApp" + "Send enquiry" CTAs in place of Add-to-Cart
- Pages: Our Story, Contact / Bulk orders (saved to DB), Return policy, Shipping policy,
  Privacy, Terms (admin-editable)
- Option (admin): hide prices from guests → "Login to see price"
- SEO: metadata per page, sitemap.xml, robots.txt, Open Graph

### Customer accounts

- Login with **mobile number or email + OTP**
  - Phase 1 uses a **static OTP** (`STATIC_OTP` env var, default `123456`) — swap for SMS/email provider later
- Auto-registration on first login; profile (name, email, phone)
- Wishlist
- My enquiries (history + status)

### Admin panel (`/admin`, email + password, separate from customer OTP)

- Dashboard: counts (products, customers, new enquiries), recent enquiries, low-stock variants
- Products: create / edit / archive, variants (SKU, price, MRP, stock, weight), images
  (upload or URL), GST %, HSN, SEO fields, featured flag
- Categories: CRUD, image, sort order
- Home banners & testimonials: CRUD
- Enquiries: list, status (new / contacted / closed), notes
- Customers: list, detail
- Content pages: edit Our Story / policy pages
- **Store settings**
  - Store info, phone/WhatsApp, emails, address, socials, GSTIN, FSSAI (optional until available)
  - Announcement bar text
  - Pricing: prices include GST (yes/no), default GST %
  - Delivery: free delivery on all orders **or** above threshold (₹), flat shipping fee
  - COD: enabled (yes/no), COD fee, max COD order value
  - Return / replacement policy text, return window (days)
  - Show prices to guests (yes/no)

These delivery/COD values are shown on product pages in Phase 1 and are consumed by the
checkout in Phase 2 — no rework needed.

---

## Phase 2A — Ordering with Cash on Delivery (current)

Online ordering that works **without** a payment-gateway or courier account.

- **Ordering switch** (Admin → Settings): turn online ordering on/off; when off the site stays
  in Phase 1 enquiry mode
- **Cart**: guest + logged-in (merged on login), quantity limits by stock, free-delivery progress
- **Checkout** (login required): address book (add / edit / default), Indian states, PIN validation,
  coupon, order note, live order summary with GST breakup, delivery charge and COD fee from settings
- **Payment**: Cash on Delivery per admin rules (enabled, fee, max order value). Online payment
  shown as "coming soon". Payment code sits behind a provider interface so Razorpay/PhonePe
  plugs in without touching checkout
- **Orders**: order number (e.g. `GV-261003-0042`), price/tax/address snapshots, stock reserved on
  placement and restored on cancellation, status history
  (placed → confirmed → packed → shipped → out for delivery → delivered / cancelled)
- **Manual shipping**: admin enters courier, AWB/tracking number and tracking link on dispatch
- **My Orders**: list, detail, status timeline, tracking link, cancel before dispatch, reorder,
  printable invoice
- **Admin**: orders list with filters, order detail, status updates with notes, mark COD paid,
  cancel with restock, printable invoice / packing slip; dashboard order & revenue stats
- **Coupons**: flat / %, min order value, max discount, validity dates, total and per-customer limits,
  first-order-only
- Invoices say "Order Invoice" until a GSTIN is saved in Settings, then "Tax Invoice"
- Unit tests for pricing / tax / coupon calculations

## Phase 2B — Integrations (parked until accounts are available)

- **Payment gateway** — Razorpay or PhonePe (decision pending): online checkout, webhook signature
  verification, payment retry, refunds
- **Shiprocket**: auto shipment + AWB, labels, pickup, tracking webhooks, PIN serviceability
- ~~**Real OTP**~~ ✅ SMS OTP via 2Factor.in (Oct 2026). Still to do: email OTP (Resend), Turnstile bot protection
- **Notifications**: order confirmation/shipping emails & SMS (WhatsApp once Business API is ready)
- Public "Track order" page (order ID + phone)
- Sales & GST reports, returns/replacements workflow, bulk label printing

## Phase 3 — Growth

- Ratings & reviews with photos (moderated), verified-buyer badge
- Bundles / gift sets (e.g. Diwali Pooja Kit), gift wrap & message
- Abandoned-cart recovery, back-in-stock alerts, newsletter
- Blog / recipes / festival guides (SEO)
- WhatsApp Business API notifications
- Staff roles & permissions, audit log
- Analytics: GA4, Meta Pixel, Clarity; Google Merchant Center & Meta catalog feeds

## Phase 4 — Scale

- Ghee subscriptions (monthly auto-delivery)
- Loyalty points, referral codes
- Hindi language toggle
- PWA / app-like experience, festival pre-orders
- Wholesale / B2B price tiers

---

## Pending from client

- [ ] Postgres connection string (placeholder in `.env`)
- [ ] GSTIN, FSSAI licence number
- [ ] Razorpay account (Phase 2), Shiprocket account (Phase 2)
- [ ] SMS/email OTP provider (Phase 2)
- [ ] WhatsApp Business API (Phase 3)
- [ ] Professional product photography (stock images used for now)
- [ ] Final prices & GST rates per SKU (editable in admin)
