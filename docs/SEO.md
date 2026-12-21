# SEO SOLEVERSE

## Yang sudah aktif (tanpa domain)
- `<html lang="id">`, judul dan meta description berbeda untuk tiap halaman, Open Graph dan Twitter title/description.
- Judul dan meta diatur dua kali: saat halaman dibuka (`src/utils/seo.js`) dan ditulis ke HTML statis saat build (`scripts/seo-postbuild.mjs`, otomatis lewat `npm run build`). Jadi crawler dan pratinjau tautan yang tidak menjalankan JavaScript tetap melihat meta yang benar.
- Data per halaman ada di `src/data/seoPages.js` (judul, deskripsi, data terstruktur). Ubah di sana.
- Alamat bersih: `/`, `/koleksi`, `/merek`, `/tentang-kami`, `/product/<id>`. Tiga alamat pertama menampilkan beranda dan langsung menggulir ke bagiannya.
- Checkout, pesanan, dan halaman tidak ditemukan diberi `noindex` dan diblok di `robots.txt`.
- Data terstruktur: `WebSite` (beranda) dan `Product` (nama, merek, deskripsi, kategori). TIDAK ada rating, ulasan, stok, atau harga selama harga masih simulasi (`storeConfig.pricesAreDemo`). Harga baru masuk otomatis setelah `pricesAreDemo` diubah menjadi `false`.

## Yang menunggu domain final
Canonical, `og:url`, `og:image`, `sitemap.xml`, dan baris `Sitemap:` di `robots.txt` sengaja belum dibuat karena domain belum ada dan tidak boleh dikarang.

Cara mengaktifkan setelah domain tersedia:
1. Salin `.env.example` menjadi `.env.production`.
2. Isi `VITE_SITE_URL=https://domain-kamu.com` (tanpa garis miring di akhir). Atau isi variabel itu di pengaturan hosting.
3. Jalankan `npm run build`. Selesai: semua di atas dibuat otomatis (sitemap berisi semua halaman publik).

## Catatan
- Gambar pratinjau (`og:image`) memakai foto contoh beresolusi rendah. Ganti `siteConfig.ogImagePath` dengan gambar 1200 x 630 px milik toko.
- Halaman produk dan beranda tetap aplikasi satu halaman (SPA). Meta statis per halaman membantu crawler, tetapi isi halaman tetap dirender oleh JavaScript.
