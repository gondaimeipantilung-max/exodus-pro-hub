## Overview

Big scope but a lot already exists (Supabase schema, auth context, admin route, order flow, WhatsApp handoff, media bucket). I'll build in careful phases, verify after each, and NOT touch working customer flows unless the task requires it. No destructive deletes.

## Phase 1 — Neon + Black theme, no glitches

- Update `src/styles.css` tokens: background near-black, primary neon (cyan/green) + secondary neon orange, glow shadows, glass tokens. Keep contrast + mobile-first.
- Keep same class names so components don't break.

## Phase 2 — Homepage redesign to match reference

- Top bar: 3-bar menu (left), centered wordmark, bell (right).
- Announcement strip (from `site_settings`).
- Hero banner (from `hero_banners`).
- Search bar (filters trending + categories client-side).
- 4 action tiles: Active Users (1.7K static/animated), Leaderboard, Region Check, Add Wallet.
- Trending Now horizontal scroll.
- Category grid (MLBB, BGMI, YT, IG, Accounts).
- Floating WhatsApp button (uses `site_settings.whatsapp`).
- Bottom nav: Home / Orders / Wallet / Profile.

## Phase 3 — Hamburger drawer

Slide-out sheet with: user card (name + balance + Dashboard + My Orders), then Home, Profile, Orders, Add Balance, Leaderboard, Region Check, Refund Policy, Terms, Privacy, Contact Us. Coming-soon toasts for unbuilt items.

## Phase 4 — MLBB packages sub-tabs

Add `pack_type` to `products` (enum-like text: `diamonds`, `weekly_pass`, `double_diamonds`, `twilight_pass`, `starlight`). Category page shows pill tabs when category is MLBB. Filters existing products by pack type. Migration + admin edit control.

## Phase 5 — New "Accounts" category

Seed `accounts` category. Large-photo card layout on that category page (like real-estate previews). Reuses product schema (title, image_url, price, description).

## Phase 6 — Leaderboard page

New route `/leaderboard`. Server fn aggregates completed orders in `mlbb` category grouped by `game_uid` for today + past 7 days. Renders ranked list with medal styling. Empty state when no data.

## Phase 7 — Image persistence fix

Root cause: some admin forms still write to `localStorage` via old `store.ts`. Audit `src/routes/admin.tsx` + settings tabs — replace any local-only image state with `uploadMedia` → DB update via `db.ts` hooks. Verify persistence by refreshing.

## Phase 8 — Authentication polish

- Ensure single `/auth` handles both roles (already does).
- Error text: show "Invalid email or password." for bad creds.
- Guard `/admin`: redirect non-admins to `/`, unauth to `/auth` (client-side via `useAuth`, since Supabase session is client-side).
- Ensure Agou promotion trigger exists (already in `handle_new_user`).

## Phase 9 — Premium Admin Control Center (redesign)

Rebuild `src/routes/admin.tsx` layout with:
- Left sidebar (icon + label, collapsible).
- Top bar (search, notifications badge, admin avatar, sign out).
- Neon-glass cards with subtle animations.
- Sections (each is a component in `src/components/admin/`):
  - Dashboard (metrics from `orders`)
  - Orders (search/filter/status)
  - Products (CRUD + pack_type + fulfillment)
  - Categories
  - Payment Gateway (Razorpay: key id in `site_settings`, secret via `add_secret` when user provides)
  - Supplier API (Smile One in `site_settings`; secrets via secret store)
  - Website Settings (logo, banners, contact, footer, socials, SEO, maintenance)
  - Coupons
  - Customers (list from `profiles` + orders count)
  - Notifications (broadcast + banner)
  - Media Library
  - Admins (list `user_roles`, promote/demote — server fn with role check)

## Phase 10 — Verify

- Playwright: load `/`, screenshot; sign in as Agou, land on `/admin`, screenshot; upload a logo, refresh, still there.
- Check console + network for errors.

## Not doing (unless you confirm)

- Razorpay live checkout wiring (needs your keys + business decision; UI + storage ready).
- Smile One live API calls (needs your credentials; UI + storage ready, stub call).
- Real "Active Users" analytics (shows configurable number from settings, default 1.7K).

Reply "go" and I'll execute phase by phase, verifying after each.