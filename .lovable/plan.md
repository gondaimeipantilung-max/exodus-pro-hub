## Scope

This is a large multi-part rebuild. I'll plan it in phases so we agree before I touch code. Two big themes:

1. **Customer site redesign** (inspired by your reference screenshots: top bar with menu + logo + bell, hamburger drawer with Profile/Orders/Add Balance/Leaderboard/Region Checker/Refund/Terms/Privacy/Contact, hero banner, search, 4 quick-action tiles, Trending Now, bottom nav: Home / Orders / Wallet / Profile, floating WhatsApp button, category pages with "Enter Account Details" + "Select Package" sub-tabs).
2. **Separate professional Admin Portal at `/admin`** with role-based access, full control center (orders, products, customers, payments, supplier API, settings, coupons, notifications, admins), built on Supabase auth + roles, plus durable persistence so admin changes never disappear.

## Phase 1 — Persistence fix + Supabase schema (foundation)

Root cause of "images disappearing": everything currently lives in `localStorage`. We move all admin-editable content to Supabase so it's permanent and shared across devices.

New tables (with RLS + grants):
- `profiles` (id → auth.users, full_name, balance, created_at)
- `user_roles` (user_id, role enum: admin | customer) + `has_role()` security-definer function
- `categories` (slug, name, tagline, description, cover_url, sort)
- `products` (id, category_slug, title, subtitle, description, price, processing_time, image_url, fulfillment_type: auto|manual, stock_status, hidden, sort)
- `site_settings` (singleton: brand_name, tagline, logo_url, whatsapp, email, socials, announcement, payment_qr_url, upi_id, payment_note, razorpay_key_id, razorpay_enabled, supplier_api_url, supplier_enabled, etc. — secrets stay in Supabase secrets, not this table)
- `hero_banners` (id, image_url, title, subtitle, cta, sort)
- `faqs`, `reviews`
- `coupons` (code, type, value, expires_at, active)
- `notifications` (user_id nullable for broadcasts, title, body, read)
- `media_library` (uploads bucket pointer)
- `orders` — already exists, add `fulfillment_type`, `user_id`, `coupon_code`

Storage bucket `media` (public) for logos, banners, product/category images, payment QR.

## Phase 2 — Auth + roles

- Enable email/password + Google sign-in.
- Create `Agou` admin account (agou.admin@exodusstore.com) seeded with `admin` role; password set in Supabase.
- Login page: after sign-in, look up role → admin redirects to `/admin`, customer to `/`.
- No "Admin" link on the public site. `/admin` route gated by `has_role('admin')` server-side.

## Phase 3 — Customer site redesign

- New top bar: hamburger (left), centered logo, bell (right).
- Hamburger drawer: user card (name + balance + Dashboard/My Orders), then Home, Profile, Orders, Add Balance, Leaderboard, Region Checker, Refund Policy, Terms, Privacy, Contact Us.
- Announcement strip (closable) — editable from admin.
- Hero banner slider (admin-controlled).
- Search bar.
- 4 quick-action tiles: Active Users / Leaderboard / Region Check / Add Wallet.
- Trending Now horizontal scroll of featured products.
- 4 main category tiles (MLBB, BGMI, YouTube, Instagram).
- Bottom nav (mobile): Home / Orders / Wallet / Profile.
- Floating WhatsApp button.
- Category page: "Enter Account Details" card on top (Player ID / Zone ID for MLBB, UID for BGMI, Gmail for YouTube, IG link for Instagram), then "Select Package" pill tabs (Normal Pack / Weekly Pass / etc.), then package list with image + name + price chip.
- Buy flow: form → QR payment → "Done" → WhatsApp redirect (manual) OR auto-fulfillment call (MLBB once supplier connected).

## Phase 4 — Admin Portal (`/admin`)

Separate layout, sidebar nav, dark glass SaaS feel. Sections:
- **Dashboard**: totals (orders, revenue, pending, completed, customers), recent activity, simple charts (recharts).
- **Orders**: table, search, filter by status, update status, delete.
- **Products**: CRUD, image upload to `media` bucket, fulfillment mode dropdown per product, hide/show, reorder.
- **Categories**: CRUD, cover image, sub-pack tabs config.
- **Customers**: list + each customer's order history.
- **Payments**: Razorpay key id (public) editable, enable toggle, test ping. Razorpay secret stored via Supabase secret, not in DB.
- **Supplier API**: URL + enable toggle in DB, key/secret in Supabase secrets, "Test" button calls a server fn.
- **Website Settings**: logo, banners, contact, socials, announcement, payment QR, UPI ID, WhatsApp number.
- **Coupons**: CRUD.
- **Notifications**: broadcast or per-user.
- **Admin Management**: list users, promote/demote role (admin only).
- **Media Library**: browse, upload, reuse uploaded images.

All writes use server functions with `requireSupabaseAuth` + admin role check.

## Phase 5 — Fulfillment

- Each product has `fulfillment_type`.
- On checkout: write order → if `auto` and supplier enabled → call supplier server fn (stub now, real call when you give Smile One creds) → update status. If `manual` → WhatsApp redirect with prefilled message (existing flow, kept).

## Phase 6 — Realtime sync

Subscribe customer pages to Supabase realtime on `site_settings`, `products`, `categories`, `hero_banners` so admin changes appear instantly without refresh.

## What I need from you to start

1. **Confirm this plan** (or tell me what to cut / reorder).
2. **Razorpay + Smile One API keys** — not needed now; I'll wire the settings UI and store placeholders. You paste real keys later via admin panel (public ones) and via Lovable Cloud secrets (private ones).
3. **Logos, banners, QR** — not needed now; placeholders + upload UI ready from day one, every image swappable via Media Library.

This is a multi-step build. After approval I'll execute in this order:
1. DB migration (Phase 1 + 2 schema, roles, seed admin role row for Agou's email so the account auto-promotes on first sign-up).
2. Auth + admin gate.
3. Customer redesign.
4. Admin portal sections (Dashboard, Orders, Products, Categories first; then Settings/Payments/Supplier/Coupons/Notifications/Admins/Media).
5. Fulfillment + realtime.

Reply "go" to start with Phase 1, or tell me to adjust.
