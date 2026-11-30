# Alif Galeri Hijab — Ionic 9 Refactor Design

**Date:** 2026-11-30
**Branch:** `refactor/ionic-9-angular`
**Source Repository:** `https://github.com/banhandy/alif` (`main`)

---

## 1. Repository Strategy & Tech Stack
- **Git workflow:** Original Ionic 1 / AngularJS / Cordova source remains preserved on `main` in git history. All refactored code lives on branch `refactor/ionic-9-angular`.
- **Frontend Framework:** Ionic 9 (`@ionic/angular@^9.0.14`) with standalone components (`@ionic/angular` root exports) + `ionicons@^8.1.1`.
- **Angular Version:** Angular 21 LTS (`@angular/core@^21.2.26`, `@angular/cli@^21.2.31`, Signals, `@angular/router`, Reactive Forms, `@angular/build:application`). Angular 21 LTS is chosen because Angular 22 requires Node `>=22.22.3` whereas this environment runs Node `v22.22.1`.
- **Native Bridge:** Capacitor 8 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/preferences`, `@capacitor/status-bar`, `@capacitor/keyboard`, `@capacitor/share`), replacing legacy Cordova/ngCordova/OneSignal.
- **Preserved Brand Assets:**
  - `src/assets/img/logo_banner.png`
  - `src/assets/img/home_slider/1.jpg`–`4.jpg`
  - `src/assets/img/keep.png`, `on-hold.png`, `processing.png`, `completed.png`, `cancelled.png`
  - Plus bundled offline SVG product and category illustrations in `src/assets/img/categories/` and `src/assets/img/products/` so the entire app renders cleanly offline without broken external URLs.

---

## 2. Swappable Data Layer & Domain Rules (Option A)
Since `alifgalerihijab.com` is closed, all remote WooCommerce & WordPress REST calls are replaced by an abstraction layer:
- **`STORE_REPOSITORY` (`InjectionToken<StoreRepository>`):** Clean async repository contract for catalog, categories, product variations, coupons, auth/customer profiles, orders, and inbox posts. Swapping in Supabase, Firebase, or WooCommerce REST v3 later requires only implementing and providing `StoreRepository`.
- **`LocalMockStoreRepository`:**
  - Seeded with realistic **Alif Galeri Hijab** catalog (6 categories, 16 products with `Warna` variations and simple items, Indonesian reviews, 4 coupons including `ALIF10`, `DISKON15K`, `PASHMINA20`, and expired `EXPIRED50`, 5 Inbox posts, and a demo customer `demo@alifgalerihijab.com` / `demo123` with sample orders across `pending`, `on-hold`, and `completed`).
  - Persists user sessions, registered accounts, orders, cart, and read-inbox state via `@capacitor/preferences` (with `localStorage` fallback on web).
  - **Keep-stock reservation:** Dynamically calculates `keepQty = sum(pending order quantities)` per product or variation and `availableQty = max(0, stockQty - keepQty)` (`Sisa`), blocking over-ordering and re-validating the cart before checkout.
  - **Coupon engine:** Supports percentage, fixed-cart, expiry checks, minimum spend, and product/category include & exclude rules.

---

## 3. Screens, Navigation & Modernized UI
Warm Hijab Boutique visual theme (`#8e3b5c` berry-plum primary, `#b86b82` dusty mauve secondary, `#c99a5b` soft gold accent, dark-mode CSS variables) with full feature & route parity:
- **Global Shell (`AppComponent`):** Side menu with brand logo, quick product search modal (`ProductSearchModalComponent`), `Home`, `Toko`, `Kategori` list, Account links (`Login` / `Registrasi` or `Pesananku`, `Inbox` with unread badge, `Logout`), and `Reset Data Demo`. Persistent header cart button opens `CartModalComponent`.
- **Pages:**
  - `/home` — Hero promo slider + featured products + categories + active coupon banner + footer.
  - `/browse` — Full catalog (`Toko`) with searchbar, category chips, pull-to-refresh, infinite scroll, and expandable variation accordions showing `Stok / Keep / Sisa`.
  - `/categories` & `/categories/:slug` — Category directory and filtered catalog.
  - `/search/:productId` — Direct search result page from quick search modal.
  - `/product/:id` — CSS scroll-snap `ImageCarouselComponent`, image download/share (`MediaService`), price/rating card, description, weight & attributes table, interactive variation selector + sticky Add-to-Cart bar, and customer reviews.
  - `/login` & `/signup` — Reactive forms with validation, 1-tap demo login, and full 34 Indonesian provinces (`ID`) + shipping address sync.
  - `/checkout` (auth-guarded) — Pre-filled billing/shipping address, order summary with coupon discount & total weight (`gram`), payment selector (`Bank Transfer` -> `on-hold`, `Keep` -> `pending`), order confirmation modal.
  - `/orders` (auth-guarded `ion-tabs`) — `Keep` (`pending`, with total price/weight summary, search filter, `Bayar` and `Batalkan Keep` actions), `Belum Lunas` (`on-hold`/`processing`), and `Lunas` (`completed`) tabs with expandable line items.
  - `/inbox` & `/inbox/:postId` (auth-guarded) — Announcements list with unread badges and post detail reader.

---

## 4. Verification & Testing Strategy
- **Unit tests (Vitest + jsdom):** `LocalMockStoreRepository` (Keep-stock reservation, release on cancel, status transitions, auth), `CartService` (stock limits, weight, all coupon rules, `validateCartAgainstLiveKeep`), and `InboxService` (unread counts & mark-as-read).
- **Build check:** `npm run build` producing clean `www/` output.
- **Browser UI verification:** Run `ng serve` and verify all primary user flows interactively in a live browser with zero console errors or broken images.
