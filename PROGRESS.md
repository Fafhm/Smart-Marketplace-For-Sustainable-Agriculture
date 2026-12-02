# 📋 Progress Tracker

> MVP: Smart Marketplace for Sustainable Agriculture
> Use this file to track and divide work. Check items off as they are completed.
> Requirement IDs (FR-x / NFR-x) reference the requirements list in `README.md`.

---

## ✅ Done (already scaffolded)

### Setup & Config
- [x] Project structure created (`src/app`, `src/lib`, `prisma`, etc.)
- [x] `package.json` with scripts (dev, build, prisma, seed) and dependencies pinned
- [x] `tsconfig.json`, `next.config.ts`
- [x] `.gitignore` (secrets, build output, node_modules)
- [x] `.env.example` (DATABASE_URL, AUTH_SECRET)
- [x] `README.md` (features, setup guide, API reference, roadmap)

### Database
- [x] Prisma schema: User, Farm, Certification, VerificationRequest, Product, Order, OrderItem, Review, Notification
- [x] Seed script with demo accounts (admin, 2 farmers, buyer, 3 products)

### Backend (API routes)
- [x] Auth: register / login / logout with JWT cookie sessions (FR-1, FR-2)
- [x] Product catalog GET with search + category/tag/region/price filters (FR-10, FR-11, FR-12)
- [x] Product CRUD — farmer-only create/update/delete, admin moderation (FR-5–FR-9)
- [x] Orders: place with stock check + CO₂ impact estimate, buyer/farmer listing, status transitions (FR-14–FR-20, FR-23)
- [x] Farm profile GET/PATCH (FR-3)
- [x] Admin dashboard endpoint: metrics + approve/flag/verify actions (FR-26, FR-27)

### Frontend (pages)
- [x] Landing page
- [x] Marketplace with live search & filters
- [x] Product detail page (farm info, badges, reviews display)
- [x] Cart (localStorage) + Checkout page (delivery/pickup, mocked payment)
- [x] Login & Register pages with role selection
- [x] Farmer Hub dashboard (profile edit, listings, incoming orders)
- [x] Admin dashboard (metrics cards, moderation queues)
- [x] Global CSS styling

---

## 🔲 To Do

### Track A: Make it run (critical path — do first)
> Owner: ____________  Status: not started

- [ ] **A1.** Install PostgreSQL (local or free Neon/Supabase) and set `DATABASE_URL` in `.env`
- [ ] **A2.** Generate a real `AUTH_SECRET` (`openssl rand -base64 32`)
- [ ] **A3.** Run `npm install`
- [ ] **A4.** Run `npm run prisma:migrate` — verify schema applies cleanly
- [ ] **A5.** Run `npm run db:seed`, then `npm run dev` and click through all pages as buyer/farmer/admin
- [ ] **A6.** Fix any TypeScript/build errors surfaced by `npm run build`

### Track B: Payments & notifications (core gaps in MVP)
> Owner: ____________  Status: not started

- [ ] **B1.** Integrate a real payment gateway (Stripe or local PSP) — replace `mock_` paymentRef in `src/app/api/orders/route.ts`, add webhook for payment confirmation (FR-16)
- [ ] **B2.** Email notifications (Resend/SendGrid): order confirmation, order status updates (FR-25)
- [ ] **B3.** Order confirmation email flow + notification preferences

### Track C: Missing MVP features from requirements
> Owner: ____________  Status: not started

- [ ] **C1.** Review submission UI — buyer writes a 1–5 star review after delivery (FR-21; API model exists, no form yet)
- [ ] **C2.** Certification document upload + verification request submission UI (FR-4; schema exists, no UI)
- [ ] **C3.** Image upload for products/farms — wire S3-compatible storage (FR-5; `photoUrls` fields exist but unused)
- [ ] **C4.** Seasonal availability calendar per farmer (FR-24)
- [ ] **C5.** Dispute/cancellation flow with 24h window (FR-20)
- [ ] **C6.** Buyer order history + reorder button page (FR-19)
- [ ] **C7.** Notification center UI (in-app) — data model + creation exists, no page to read them
- [ ] **C8.** Location-radius search upgrade (PostGIS or lat/lng distance calc) (FR-12)
- [ ] **C9.** Better CO₂ impact methodology + display per product, not just per order (FR-23)

### Track D: Quality, security & polish
> Owner: ____________  Status: not started

- [ ] **D1.** Rate limiting on auth + order endpoints
- [ ] **D2.** Security review: auth guards on every server action (spot-check each route)
- [ ] **D3.** Error/empty states + loading skeletons on all pages
- [ ] **D4.** Accessibility pass (labels, contrast, keyboard nav)
- [ ] **D5.** Unit + integration tests (Vitest/Playwright) for checkout and moderation flows
- [ ] **D6.** Audit logging for order/payment state changes (NFR-7)
- [ ] **D7.** GDPR basics: account deletion, data export (NFR-4)

### Track E: Launch prep
> Owner: ____________  Status: not started

- [ ] **E1.** Deploy to hosting (Vercel/Render + managed Postgres), CI/CD via GitHub Actions
- [ ] **E2.** First admin account setup flow (remove reliance on seed)
- [ ] **E3.** Farmer onboarding guide + recruit pilot cohort (20 farmers target)
- [ ] **E4.** Analytics: checkout conversion, GMV, repeat-purchase tracking (Success Metrics)
- [ ] **E5.** i18n scaffolding for second language (NFR-6)

---

## 🧭 Suggested Work Division

| Track | Type | Best suited for |
|---|---|---|
| A | Foundational / setup | Solo — do first; nothing is testable until this is done |
| B | Backend / integrations | Developer comfortable with payment & email APIs |
| C | Feature work | Frontend / full-stack developers (items are independent) |
| D | QA / security | Reviewer or QA-focused contributor |
| E | Launch / ops | Team lead or ops person |

**Order of execution:** A → B/C (parallel) → D → E.

---

## 📝 Change Log

| Date | Change | By |
|---|---|---|
| 2026-12-02 | Initial scaffold created (all "Done" items) | — |
