# 📱 Alif Galeri Hijab — Mobile App

A mobile e-commerce application for **Alif Galeri Hijab**, built with the Ionic Framework and AngularJS, powered by a WooCommerce backend.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Ionic 1.x](https://ionicframework.com/) |
| Language | AngularJS (Angular 1.x) |
| Backend | WooCommerce REST API |
| Push Notifications | OneSignal |
| Local Storage | ngStorage |
| Device APIs | ngCordova |

---

## ✨ Features

- **Product Catalog** — Browse products by category or search by name
- **Product Detail** — View individual product pages
- **User Authentication** — Sign up and log in
- **Shopping Cart & Checkout** — Full cart and checkout flow
- **Order History** — View past orders (`myorder` state)
- **Push Notifications** — Powered by OneSignal
- **Search with Filter Bar** — Ionic filter bar integration (`jett.ionic.filter.bar`)
- **Searchable Select Dropdown** — Custom `ionSearchSelect` directive with modal search

---

## 📂 App Structure

### Angular Modules

```
starter                  → Root app module
starter.services         → Services and shared utilities
starter.controllers      → Screen controllers (referenced via routes)
```

### Services

| Service | Description |
|---|---|
| `WC` | Initializes and returns a WooCommerce API client instance |
| `DataLoader` | Generic HTTP GET helper using `$http` |

### Directives

| Directive | Description |
|---|---|
| `ionSearchSelect` | Custom searchable dropdown using Ionic Modal. Supports `keyProperty`, `valueProperty`, `title`, `templateUrl`, and `animation` attributes |

---

## 🗺️ App Routes

| Route | URL | Controller | Template |
|---|---|---|---|
| `app` | `/app` | `AppCtrl` | `menu.html` |
| `app.home` | `/app/home` | `HomeCtrl` | `home.html` |
| `app.browse` | `/app/browse` | `BrowseCtrl` | `browse.html` |
| `app.categories` | `/app/categories` | `CategoriesCtrl` | `categories.html` |
| `app.category` | `/app/categories/:categoryID,:categoryName` | `CategoryCtrl` | `category.html` |
| `app.categorysearch` | `/app/categoriessearch/:searchName` | `CategorySearchCtrl` | `categorysearch.html` |
| `app.product` | `/app/product/:productID` | `ProductCtrl` | `product.html` |
| `app.signup` | `/app/signup/` | `SignUpCtrl` | `signup.html` |
| `app.login` | `/app/login/` | `LoginCtrl` | `login.html` |
| `app.checkout` | `/app/checkout/` | `CheckoutCtrl` | `checkout.html` |
| `app.myorder` | `/app/myorder/` | *(see controllers)* | `myorder.html` |

---

## ⚙️ Configuration

### WooCommerce API

The app connects to the WooCommerce store at `http://www.alifgalerihijab.com` using consumer key/secret credentials defined in the `WC` service (`js/services.js`).

> ⚠️ **Security Notice:** API credentials are currently hardcoded in the source. For production builds, move these to environment variables or a secure configuration file and ensure they are excluded from version control via `.gitignore`.

### OneSignal Push Notifications

OneSignal is initialized in the `.run()` block with the app's OneSignal App ID. A callback (`notificationOpenedCallback`) handles deep-linking when a notification is tapped.

### Ionic Config

- Tab bar position is set to `bottom`
- Keyboard accessory bar is hidden
- Viewport scroll is disabled when keyboard is open
- Status bar uses the default style

---

## 🛠️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) & npm
- Ionic CLI: `npm install -g ionic`
- Cordova: `npm install -g cordova`

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/alif-mobile.git
cd alif-mobile

# Install dependencies
npm install

# Add target platform
ionic platform add android
# or
ionic platform add ios
```

### Running the App

```bash
# Run in browser
ionic serve

# Run on Android device/emulator
ionic run android

# Run on iOS device/emulator
ionic run ios
```

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `ionic` | UI framework and mobile navigation |
| `woocommerce-api` | WooCommerce REST API client |
| `ngStorage` | Local storage with AngularJS |
| `ngCordova` | Cordova plugin wrappers for Angular |
| `jett.ionic.filter.bar` | Ionic filter/search bar component |
| `OneSignal` (Cordova plugin) | Push notification support |

---

## 📄 License

This project is proprietary to **Alif Galeri Hijab**. All rights reserved.

---

> Built with ❤️ using Ionic + AngularJS + WooCommerce
