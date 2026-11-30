# Alif Galeri Hijab — Mobile App (Ionic 9 + Angular 21 + Capacitor 8)

Aplikasi e-commerce **Alif Galeri Hijab Sidoarjo** (*Pusat Grosir Jilbab & Busana Wanita*), di-refactor ke **Ionic 9 + Angular 21 (Standalone + Signals) + Capacitor 8** dengan tema **Original Ionic Apple iOS White**.

---

## Latar Belakang & Video Showcase (2016)

Proyek ini awalnya dibuat pada tahun **2016** sebagai proyek eksperimen untuk menguji integrasi **WooCommerce REST API** dengan **Ionic Platform** (Ionic 1 / AngularJS / Cordova) untuk toko **Alif Galeri Hijab**.

- **Video Showcase / Panduan Pengguna (2016):** [Tonton di YouTube — Alif Galeri Hijab App Showcase](https://www.youtube.com/watch?v=Pv9daPSF6TU) *(menunjukkan alur penggunaan aplikasi seperti jelajah produk, variasi warna & stok keep, keranjang, checkout, serta pesanan)*.

Karena situs lama (`alifgalerihijab.com`) sudah tutup, versi refactor ini mengganti koneksi WooCommerce/WordPress lama dengan lapisan abstraksi `STORE_REPOSITORY` dan backend bawaan offline (`LocalMockStoreRepository`) yang persisten di perangkat.

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | **Ionic 9** (`@ionic/angular@^9.0.14`, Apple iOS White theme) |
| Frontend | **Angular 21 LTS** (`@angular/core@^21.2.26`, Standalone Components, Signals, Reactive Forms) |
| Icons | **Ionicons 8** (`ionicons@^8.1.1`) |
| Native Runtime | **Capacitor 8** (`@capacitor/core`, `preferences`, `status-bar`, `keyboard`, `share`) |
| Unit Testing | **Vitest 4** + `jsdom` |

---

## Fitur Utama

- **Home & Promo Slider** — Carousel banner, produk unggulan, kategori utama, serta informasi kupon aktif.
- **Toko & Kategori (`Browse`, `Categories`, `Category`)** — Pencarian real-time, filter chip kategori, pull-to-refresh, infinite scroll, dan accordion variasi warna lengkap dengan perhitungan live **Stok / Keep / Sisa**.
- **Detail Produk** — Carousel gambar, unduh/bagikan foto produk, spesifikasi & berat (`gram`), pilihan variasi interaktif, dan ulasan pelanggan.
- **Keranjang & Mesin Kupon (`CartModal`)** — Tambah/kurang jumlah item dengan validasi stok sisa, hitung berat total, dan kupon diskon.
- **Checkout & Pesananku (`Keep`, `Belum Lunas`, `Lunas`)** — Alamat 34 provinsi Indonesia, pilihan **Keep** (status `pending`, mengunci stok sementara) atau **Bank Transfer** (status `on-hold` / *Belum Lunas*), tombol *Bayar (Transfer)* dan *Batalkan Keep* untuk melepas stok.
- **Autentikasi & Inbox** — Login, Registrasi pelanggan baru, pengumuman di Inbox dengan badge pesan belum dibaca, dan fitur **Reset Data Demo**.

---

## Akun Demo & Kode Kupon

- **Email / Username Demo:** `demo@alifgalerihijab.com` (atau `demo`)
- **Password Demo:** `demo123` *(tersedia tombol 1-tap "Masuk dengan Akun Demo" di halaman Login)*
- **Kode Kupon Aktif:**
  - `ALIF10` — Diskon 10% semua produk (minimal belanja Rp 100.000)
  - `DISKON15K` — Potongan langsung Rp 15.000 (minimal belanja Rp 75.000)
  - `PASHMINA20` — Diskon 20% khusus kategori *Pashmina*
  - `EXPIRED50` — Kupon kedaluwarsa (untuk pengujian validasi)

---

## Arsitektur Data Swappable

Seluruh layanan membaca/menulis data melalui token injeksi `STORE_REPOSITORY` ([store.repository.ts](src/app/core/repositories/store.repository.ts)).

- Implementasi default: `LocalMockStoreRepository` ([local-mock-store.repository.ts](src/app/core/repositories/local-mock-store.repository.ts)) menggunakan seed data di [seed-data.ts](src/app/core/data/seed-data.ts) dan penyimpanan lokal via `@capacitor/preferences`.
- Untuk menyambungkan backend nyata (Supabase, Firebase, atau WooCommerce REST v3) di masa depan, cukup buat implementasi baru dari `StoreRepository` dan ganti provider `STORE_REPOSITORY` di [app.config.ts](src/app/app.config.ts).

---

## Menjalankan Proyek

```bash
# Install dependensi
npm install

# Jalankan unit test (Vitest)
npm test

# Jalankan server pengembangan di browser
npm start

# Build produksi (output ke folder www/)
npm run build

# Sinkronisasi ke Capacitor (setelah menambahkan platform android/ios)
npm run cap:sync
```

> Note: Branch `main` tetap menyimpan kode asli Ionic 1 / AngularJS, sedangkan hasil refactor berada di branch `refactor/ionic-9-angular`.
