# Alif Galeri Hijab — Mobile App (Ionic 9 + Angular 21 + Capacitor 8)

A mobile e-commerce application for **Alif Galeri Hijab Sidoarjo** (*Wholesale & Retail Hijab and Muslimah Fashion*), refactored from its original 2016 Ionic 1 / AngularJS / Cordova codebase to **Ionic 9 + Angular 21 (Standalone + Signals) + Capacitor 8** with the **Original Ionic Apple iOS White** theme.

---

## Project Background & 2016 Showcase Video

This project originally started in **2016** as an experimental build testing **WooCommerce REST API** integration on top of the **Ionic platform** (Ionic 1, AngularJS, and Cordova) for **Alif Galeri Hijab**.

- **Original 2016 App Showcase / User Guide:** [Watch on YouTube — Ionic App with WooCommerce REST API v1.1](https://www.youtube.com/watch?v=Pv9daPSF6TU)  
  *(Walks through browsing products, checking variation stock & Keep reservations, managing the cart, placing orders, checking `Pesananku` tabs, and reading Inbox posts.)*

Because the original store website (`alifgalerihijab.com`) is now closed, this refactored version replaces the deprecated WooCommerce/WordPress endpoints with a swappable repository abstraction (`STORE_REPOSITORY`) backed by offline seed data and local device persistence (`LocalMockStoreRepository`).

---

## Screenshots

| Home | Catalog & Variations (`Toko`) | Product Detail |
| :---: | :---: | :---: |
| ![Home screen](docs/screenshots/home.png) | ![Browse with variations](docs/screenshots/browse.png) | ![Product detail](docs/screenshots/product-detail.png) |

| Cart & Coupon Modal | Orders (`Pesananku → Keep`) |
| :---: | :---: |
| ![Cart modal with coupon](docs/screenshots/cart-modal.png) | ![Orders keep tab](docs/screenshots/orders-keep.png) |

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | **Ionic 9** (`@ionic/angular@^9.0.14`, Original Apple iOS White theme) |
| Frontend | **Angular 21 LTS** (`@angular/core@^21.2.26`, Standalone Components, Signals, Reactive Forms) |
| Icons | **Ionicons 8** (`ionicons@^8.1.1`) |
| Native Runtime | **Capacitor 8** (`@capacitor/core`, `preferences`, `status-bar`, `keyboard`, `share`) |
| Unit Testing | **Vitest 4** + `jsdom` |

---

## Key Features

- **Home & Promo Slider** — Hero banner carousel (`home_slider`), active coupon banner, featured products strip, and main categories list.
- **Storefront & Categories (`Toko`, `Kategori`)** — Real-time search bar, category filter chips, pull-to-refresh, infinite scroll, and expandable color variation accordions with live **Stok / Keep / Sisa** (Stock / Reserved / Available) calculation.
- **Product Detail** — Multi-image carousel, photo download/share button, product specifications & weight (`gram`), interactive variation selector chips, and customer reviews.
- **Cart & Coupon Engine** — Quantity stepper constrained by live available `Sisa` stock, total weight calculation, and promo coupon validation.
- **Checkout & Order Management (`Pesananku`)** — Supports all 34 Indonesian provinces, billing/shipping address sync, and two payment modes:
  - **Keep** (`pending`): Reserves stock immediately and tracks totals/weights in the **Keep** tab (with actions to pay via Bank Transfer or cancel to release stock).
  - **Bank Transfer** (`on-hold`): Moves orders to **Belum Lunas**, alongside completed orders in **Lunas**.
- **Authentication & Inbox** — Login (including a 1-tap Demo Login), new customer registration, announcements feed with live unread badges, and a **Reset Data Demo** option in the side menu.

---

## Demo Account & Test Coupons

- **Demo Email / Username:** `demo@alifgalerihijab.com` (or `demo`)
- **Demo Password:** `demo123` *(or tap **"Masuk dengan Akun Demo"** on the Login page)*
- **Available Coupon Codes:**
  - `ALIF10` — 10% off all items (minimum spend Rp 100.000)
  - `DISKON15K` — Flat Rp 15.000 off (minimum spend Rp 75.000)
  - `PASHMINA20` — 20% off products in the *Pashmina* category
  - `EXPIRED50` — Expired coupon (for testing expiry validation)

---

## Swappable Data Architecture

All services read and write through the `STORE_REPOSITORY` injection token ([store.repository.ts](src/app/core/repositories/store.repository.ts)):

- Default implementation: `LocalMockStoreRepository` ([local-mock-store.repository.ts](src/app/core/repositories/local-mock-store.repository.ts)), seeded from [seed-data.ts](src/app/core/data/seed-data.ts) and persisted via `@capacitor/preferences`.
- To connect a live backend later (Supabase, Firebase, or WooCommerce REST API v3), implement `StoreRepository` and swap the `STORE_REPOSITORY` provider in [app.config.ts](src/app/app.config.ts).

---

## Getting Started

```bash
# Install dependencies
npm install

# Run unit tests (Vitest)
npm test

# Start local development server
npm start

# Production build (outputs to www/)
npm run build

# Sync web assets with Capacitor native platforms
npm run cap:sync
```

> **Branch note:** The `main` branch preserves the original 2016 Ionic 1 / AngularJS / Cordova implementation; the refactored Ionic 9 app lives on `refactor/ionic-9-angular`.
