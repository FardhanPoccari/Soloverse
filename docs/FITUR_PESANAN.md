# FITUR KERANJANG DAN PEMESANAN

Keranjang sudah ada sejak Tahap 7. Yang ditambahkan sekarang adalah **sistem pemesanan**: dari keranjang, pengunjung mengisi data pemesan,
membuat pesanan, lalu mengirimkannya ke penjual (WhatsApp atau salin pesan). Semua berjalan di browser, tanpa backend.

## Alur pengunjung
1. Pilih ukuran di halaman produk, klik tambah ke keranjang.
2. Buka keranjang, klik **PESAN SEKARANG**.
3. Isi **Data Pemesan**: nama, nomor WhatsApp/HP, alamat, catatan (opsional). Isian divalidasi dan pesan kesalahan dibacakan pembaca layar.
4. Klik **BUAT PESANAN**. Muncul kode pesanan (contoh `SV-261209-0QH9`), keranjang dikosongkan.
5. Klik **KIRIM VIA WHATSAPP** (jika nomor toko diisi) atau **SALIN PESAN** lalu tempel ke chat.
6. Riwayat ada di **Pesanan Saya** (ikon struk di navbar, atau menu di HP). Pesanan bisa dihapus (ada konfirmasi).

## Yang perlu Anda isi sebagai pemilik toko
Buka `src/data/storeConfig.js` dan isi `whatsappNumber` dengan nomor WhatsApp **milik toko Anda**, format internasional tanpa `+` dan spasi,
misalnya `"6281234567890"`. Saat ini terisi `6288973009816` (+62 889-7300-9816, nomor yang Anda berikan). **Pastikan itu nomor toko Anda**, karena semua pesanan pelanggan akan terkirim ke nomor ini. Jika dikosongkan, tombol Kirim via WhatsApp tidak muncul dan pengunjung diminta menyalin pesan.

## File
| File | Fungsi |
|---|---|
| `src/data/storeConfig.js` (baru) | Nama toko dan nomor WhatsApp penerima |
| `src/utils/orders.js` (baru) | Validasi data pemesan, pembuatan pesanan, pembersihan data, teks pesan, tautan WhatsApp |
| `src/hooks/useOrders.js` (baru) | Hook pesanan (state bersama) |
| `src/components/OrderActions.jsx` (baru) | Tombol kirim WhatsApp dan salin pesan |
| `src/components/OrdersDrawer.jsx` (baru) | Panel "Pesanan Saya" |
| `src/components/CartDrawer.jsx` | Langkah keranjang, data pemesan, pesanan dibuat |
| `src/context/StoreContext.jsx`, `src/hooks/useStore.js`, `src/utils/storage.js` | State dan penyimpanan `soleverse:orders:v1` |
| `src/components/Navbar.jsx`, `SiteLayout.jsx`, `Icons.jsx` | Tombol Pesanan Saya dan drawer |
| `src/styles/store.css`, `site.css` | Gaya formulir, kartu pesanan, navbar |

## Batasan (jangan diklaim lebih dari ini)
- **Penjual tidak menerima pesanan otomatis.** Pesanan hanya tersimpan di browser pengunjung. Pesanan baru sampai ke penjual jika pengunjung mengirimnya sendiri (WhatsApp atau salin pesan).
- Status "Dibuka di WhatsApp" hanya mencatat bahwa tombol diklik. Situs tidak bisa memastikan pesan benar-benar terkirim.
- Tidak ada pembayaran, tidak ada data kartu, tidak ada ongkos kirim, tidak ada pengecekan stok, tidak ada login, dan tidak ada status pesanan dari penjual.
- Harga adalah harga contoh (DEMO). Teks pesan meminta penjual mengonfirmasi stok, harga, dan ongkos kirim.
- Nama, nomor, dan alamat disimpan di localStorage perangkat itu (maks. 20 pesanan) dan bisa dihapus lewat Pesanan Saya. Untuk toko sungguhan di masa depan, simpan pesanan di backend dengan kebijakan privasi yang sesuai.

## Pengujian (Chromium, build produksi)
25 pemeriksaan otomatis lulus: validasi form, pesan kesalahan dan fokus, kode pesanan, total, keranjang dikosongkan, badge, salin ke clipboard,
daftar pesanan, persistensi setelah refresh, isian awal dari pesanan terakhir, hapus dengan konfirmasi, JSON rusak, tiga kunci localStorage,
axe (form, pesanan dibuat, Pesanan Saya: 0 pelanggaran serious/critical), HP 390 px (menu, tanpa scroll horizontal), tanpa error console.
Regresi lama 32 dari 34 lulus; dua sisanya menguji alur "Checkout Demo" lama yang sudah digantikan.
Belum diuji: pengiriman nyata lewat WhatsApp (nomor toko belum diisi) dan perangkat sentuh fisik.
