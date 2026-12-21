# Checkout via WhatsApp (laporan perubahan)

Pemesanan hanya lewat WhatsApp. Tidak ada payment gateway, transfer otomatis, atau data kartu. Admin mengonfirmasi stok, harga, ongkos kirim, dan pembayaran secara manual.

## Alur
Katalog, detail produk, pilih ukuran, atur jumlah, Tambah ke Keranjang, Keranjang, **CHECKOUT**, isi data pemesan, **LANJUT KE RINGKASAN**, **KIRIM PESANAN VIA WHATSAPP** (WhatsApp terbuka dengan pesan terisi, pengunjung menekan kirim sendiri).

## Yang disempurnakan (bukan dibuat ulang)
| File | Perubahan |
|---|---|
| `src/pages/ProductDetail.jsx` | Pemilih jumlah (1 sampai 10) di halaman detail; ukuran tetap wajib |
| `src/components/CartDrawer.jsx` | Langkah: keranjang, data pemesan, ringkasan, selesai. Tombol CHECKOUT (nonaktif saat kosong). Data form tidak hilang saat ada error |
| `src/components/OrderSummary.jsx` (baru) | Daftar barang dengan foto, brand, nama, ukuran, jumlah, harga satuan, subtotal; blok data pemesan |
| `src/components/OrderActions.jsx` | Tombol WhatsApp (nomor dari `storeConfig.js`) dan Salin Pesan |
| `src/components/OrdersDrawer.jsx` | Riwayat: Lihat Detail, Pesan Lagi, Kirim Ulang ke WhatsApp, Hapus, Hapus Riwayat, ubah status manual |
| `src/utils/orders.js` | Validasi lengkap, kolom baru (email, kota, kecamatan, kode pos), 7 status, format pesan, migrasi data lama |
| `src/context/StoreContext.jsx` | `placeOrder(draft, status)`, `markSent`, `setStatus`, `clearOrders` |
| `src/styles/store.css` | Gaya langkah, ringkasan, status |
Keranjang (gabung produk+ukuran sama, baris terpisah untuk ukuran berbeda, qty min 1, subtotal, tersimpan) sudah ada dan hanya diuji ulang.

## Form
Wajib: nama, nomor WhatsApp, alamat lengkap (min. 10 karakter), kota, kecamatan. Opsional: email (divalidasi bila diisi), kode pos (5 angka bila diisi), catatan. Pesan error jelas dan fokus pindah ke isian pertama yang salah.

## Pesan WhatsApp
Format sesuai permintaan (Halo Admin SOLEVERSE, DETAIL PESANAN, kode, tiap produk dengan ukuran/jumlah/harga satuan, RINGKASAN total barang dan subtotal, DATA PEMESAN, catatan, permintaan konfirmasi). Dikodekan dengan `encodeURIComponent` ke `https://wa.me/<nomor>?text=...`. Tujuan diatur oleh `sendTarget` di `src/data/storeConfig.js`: `"store"` (saat ini) membuka WhatsApp ke `whatsappNumber` toko, sedangkan nomor yang diketik pengunjung ikut tertulis di isi pesan; `"customer"` membuka ke nomor yang diketik pengunjung (hanya untuk uji coba). Contoh: `docs/screenshots-checkout/contoh-pesan-whatsapp.txt`.
Penyimpangan kecil: subtotal diberi keterangan "(harga di situs masih berstatus DEMO)", dan kolom opsional yang kosong ditulis "-".

## Status pesanan (lokal, bukan dari admin)
1. Menunggu dikirim ke WhatsApp: pesanan disimpan tetapi tombol WhatsApp belum ditekan.
2. Menunggu konfirmasi admin: tombol WhatsApp ditekan. **Ini bukan bukti admin menerima pesan.**
3 sampai 7. Pesanan dikonfirmasi, Diproses, Dikirim, Selesai, Dibatalkan: **hanya catatan manual** yang diatur pengunjung lewat Lihat Detail. Situs tidak mengubahnya otomatis dan tidak bisa tahu status sebenarnya karena tidak ada backend.

## Penyimpanan
localStorage browser ini saja (`soleverse:cart:v1`, `soleverse:wishlist:v1`, `soleverse:orders:v1`), bukan database online. Tidak ikut ke perangkat atau browser lain dan hilang jika data browser dibersihkan. Tidak ada data pembayaran. Data rusak dibuang dengan aman; pesanan versi lama dimigrasi. Maksimal 30 pesanan.

## Batasan
- Pesan tidak terkirim otomatis dan tidak bisa dipastikan terkirim.
- Harga masih contoh (DEMO); stok tidak dicek; tidak ada ongkir otomatis.
- Pengiriman WhatsApp sungguhan tidak diuji (tidak mengirim pesan). Uji dengan HP di perangkat Anda sebelum dipublikasikan.

## Struk pesanan
Setelah pesanan dibuat muncul **struk** bergaya kertas kasir (`src/components/OrderReceipt.jsx`): kode, tanggal, barang, total, ongkir/pembayaran (dikonfirmasi admin), data pemesan, status lokal. Tombol **CETAK / SIMPAN PDF STRUK** membuka dialog cetak browser. Struk juga ada di riwayat (Lihat Detail & Struk). Struk adalah rincian pesanan, bukan bukti pembayaran.
