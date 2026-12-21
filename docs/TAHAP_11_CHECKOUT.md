# Tahap 11: Premium Checkout Experience (foto katalog diganti ke paket foto baru, lihat ASSET_MANIFEST.md)

## Alur
Keranjang (drawer) -> tombol CHECKOUT -> halaman `/checkout` (01 CART, 02 INFORMATION, 03 REVIEW) -> KONFIRMASI PESANAN -> `/order-success/:orderId` (04 COMPLETE) -> tombol KIRIM VIA WHATSAPP (admin 6288973009816).

- WhatsApp hanya terbuka setelah tombol ditekan. Tidak ada pengiriman otomatis.
- Status awal "Menunggu dikirim ke WhatsApp"; setelah tombol ditekan menjadi "Menunggu konfirmasi admin". Tidak pernah otomatis "dikonfirmasi".
- Tidak ada pembayaran online, tidak ada data kartu, tidak ada backend. Pesanan dan isian form hanya di localStorage browser.
- Ongkos kirim TIDAK dihitung. Tertulis "Ongkos kirim akan dikonfirmasi oleh admin melalui WhatsApp." dan "Total akhir akan dikonfirmasi oleh admin."

## Mengubah harga atau status DEMO
- Harga: `src/data/products.js` (satu daftar `raw`, field `price`).
- Label DEMO, catatan, nomor admin, teks ongkir: `src/data/storeConfig.js` (`pricesAreDemo`, `whatsappNumber`, `sendTarget`).
- Setelah harga asli diisi, ubah `pricesAreDemo` menjadi `false`; label DEMO hilang dari kartu produk, ringkasan, dan pesan WhatsApp.

## File baru
`src/pages/Checkout.jsx`, `src/pages/OrderSuccess.jsx`, `src/components/CheckoutProgress.jsx`, `CheckoutForm.jsx`, `CheckoutSummary.jsx`, `src/data/provinces.js`, `src/styles/checkout.css`.

## File diubah
`src/App.jsx` (2 rute lazy), `src/components/CartDrawer.jsx` (disederhanakan; checkout pindah ke halaman), `OrdersDrawer.jsx` (kartu: Order ID, tanggal, jumlah, total, status), `OrderSummary.jsx` (Provinsi), `Panel.jsx` (perbaikan: Pesan Lagi tidak lagi menutup keranjang yang baru dibuka), `src/utils/orders.js` (provinsi wajib, pesan WA baru), `src/utils/storage.js` (kunci isian checkout), `src/data/storeConfig.js`, `src/data/products.js` (priceIsDemo dari config), `src/styles/global.css`.

## Pengujian
Skrip `docs/screenshots-tahap11/tes-tahap11.cjs` (Playwright, build produksi, 222 pemeriksaan, 0 gagal) di 1440x900, 1280x720, 820x1180, 390x844, 375x812: keranjang kosong, tambah/ubah/hapus, refresh, masuk checkout, validasi, pindah langkah, review, kode pesanan, isi pesan WA, nomor admin, klik ganda konfirmasi (hanya 1 pesanan), riwayat, Pesan Lagi, tanpa overflow horizontal, 0 error konsol.
Belum diuji: pengiriman WhatsApp sungguhan, dialog cetak, keyboard layar HP sungguhan (hanya input 16px agar tidak auto-zoom).

## Menjalankan
`npm ci` lalu `npm run dev` (atau `npm run build` lalu `npm run preview`). Node 22 atau lebih baru.
