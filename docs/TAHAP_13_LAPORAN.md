# Tahap 13 — Copywriting Bahasa Indonesia dan SEO

## Sebelum dan sesudah (teks utama)
| Lokasi | Sebelum | Sesudah |
|---|---|---|
| Hero (H1) | FIND YOUR NEXT ICON. | TEMUKAN SNEAKERS IKONIKMU |
| Hero (deskripsi) | Discover sneakers. Explore every detail. Define your style. | Temukan koleksi sneakers pilihan dengan desain menarik untuk melengkapi gaya dan aktivitas sehari-hari. |
| Hero (tombol) | EXPLORE COLLECTION / DISCOVER MORE | JELAJAHI KOLEKSI / KENALI SOLEVERSE |
| Hero (kontrol 3D) | RESET, SCROLL | ATUR ULANG, GULIR |
| Cerita | MORE THAN JUST SNEAKERS. | LEBIH DARI SEKADAR SNEAKERS. |
| Cerita (deskripsi) | Discover the details, materials, and design behind every sneaker. | Kenali detail desain, material, dan karakter setiap sneakers sebelum menentukan pilihanmu. |
| Tahap 01/02/03 | Pilih model / Lihat detail / Simpan & pilih (teks lama) | PILIH SNEAKERS FAVORITMU / KENALI SETIAP DETAIL / SIMPAN DAN TENTUKAN PILIHANMU (teks sesuai permintaan) |
| Navigasi | Home, Collection, Brands, About | Beranda, Koleksi, Merek, Tentang Kami |
| Cari | Cari | Cari Sneakers |
| Wishlist | Wishlist | Favorit |
| Kartu / favorit | View Details | Lihat Detail |
| Keranjang | CHECKOUT | LANJUT KE CHECKOUT |
| Judul Merek | SIX BRANDS. ONE STORE. | ENAM MEREK. SATU TEMPAT. |
| Judul Koleksi | THE COLLECTION. | KOLEKSI SNEAKERS PILIHAN. |
| Filter | Brand, Reset filter | Merek, Atur ulang filter |
| Tentang Kami | About + deskripsi lama | Tentang Kami + deskripsi brand baru (tetap menyebut toko independen dan data DEMO) |
| Detail produk | Home / Collection / WISHLIST / Brand / MORE TO EXPLORE. | Beranda / Koleksi / FAVORIT / Merek / JELAJAHI SNEAKERS LAINNYA. |
| Tampilan 3D | VIEW IN 3D, Zoom in/out, Reset, viewer | TAMPILAN 3D, Perbesar/Perkecil, Atur ulang |
| Progres checkout | CART, INFORMATION, REVIEW, COMPLETE | KERANJANG, DATA DIRI, TINJAU, SELESAI |
| Pesanan | ORDER / YOUR ORDER IS READY / KEMBALI KE COLLECTION | PESANAN / PESANANMU SIAP DIKIRIM / KEMBALI KE KOLEKSI |
| 404 | NOT FOUND / SOLE NOT FOUND. | TIDAK DITEMUKAN / HALAMAN TIDAK DITEMUKAN. |
| Sapaan | "Anda" dan "kamu" bercampur | "kamu / -mu" di seluruh antarmuka |
| Deskripsi 12 produk | "..., masuk kelompok X di katalog..." | Kalimat baru yang menyebut model, merek, gaya kelompok, dan ajakan memilih ukuran. Tanpa spesifikasi, material, atau klaim keaslian. |

Tidak diubah (sengaja): SOLEVERSE, nama merek dan model, istilah teknis (WhatsApp, Checkout, Subtotal, Email), isi pesan WhatsApp ke admin, atribusi model 3D (CC BY 4.0), dan seluruh desain, animasi, GLB, serta foto.

## Optimasi SEO
Lihat `docs/SEO.md`. Ringkas: lang `id`, title dan meta description unik per halaman (beranda memakai teks yang diminta), Open Graph/Twitter, meta statis per halaman saat build, alamat `/koleksi` `/merek` `/tentang-kami`, JSON-LD WebSite dan Product tanpa data palsu, robots.txt, noindex untuk halaman pribadi, sitemap dan canonical siap aktif setelah `VITE_SITE_URL` diisi.

## File yang diubah
Baru: `src/data/siteConfig.js`, `src/data/seoPages.js`, `src/utils/seo.js`, `src/utils/routes.js`, `scripts/seo-postbuild.mjs`, `public/robots.txt`, `.env.example`, `docs/SEO.md`, `docs/TAHAP_13_LAPORAN.md`.
Diubah: `index.html`, `package.json` (script `postbuild`), `src/App.jsx`, `src/data/{heroScenes,navigation,products}.js`, `src/hooks/{useDocumentTitle,useGoSection}.js`, `src/pages/{Home,Collection,ProductDetail,Checkout,OrderSuccess,NotFound}.jsx`, `src/components/{Hero,ScrollStory,ScrollManager,Navbar,Footer,BrandShowcase,FilterBar,ProductCard,ProductGrid,SearchOverlay,WishlistDrawer,CartDrawer,CheckoutProgress,CheckoutForm,CheckoutReview,OrderActions,OrderTimeline,OrdersDrawer,ProductViewer}.jsx`, `src/three/ProductViewerCanvas.jsx`, `src/utils/orders.js` (hanya teks).

## Pengujian (build produksi, Chromium otomatis)
- Pemindaian teks yang tampil di browser (beranda, koleksi, merek, tentang kami, produk, checkout, 404, keranjang, favorit, riwayat, pencarian): tidak ada teks Inggris UI yang tersisa. Yang terdeteksi hanya kata yang memang dipakai dalam Bahasa Indonesia (detail, filter, status, subtotal) dan istilah "high-top" pada deskripsi foto.
- Alur 52 pemeriksaan lulus di desktop dan HP: menu, tombol hero, rute `/koleksi` `/merek` `/tentang-kami`, filter, pencarian, hasil kosong, Lihat Detail, keranjang, favorit, checkout sampai konfirmasi pesanan, riwayat, noindex, 404, reduced-motion.
- Hero desktop dan HP: headline dan semua caption tahapan muat, tidak terpotong. Jeda antar caption dilebarkan sedikit karena teks lebih panjang.
- Meta tiap rute (title, description, robots, canonical, lang, satu H1, JSON-LD) diperiksa; sitemap diuji dengan domain contoh sementara, lalu dibangun ulang tanpa domain.
- `npm run build` berhasil (termasuk `check:assets` dan `seo-postbuild`, meta statis untuk 17 halaman).

## Belum bisa / catatan
- Domain produksi belum ada: canonical, og:url, og:image, sitemap.xml belum dibuat (lihat docs/SEO.md).
- Halaman Keranjang, Riwayat pesanan, dan Detail transaksi: keranjang dan riwayat adalah panel di dalam halaman (tanpa alamat sendiri), detail transaksi adalah `/order-success/<id>` (noindex). Alamat produk tetap `/product/<id>`.
- Kata kunci "sneakers pria dan wanita" tidak dipakai karena katalog tidak memisahkan gender.
- Pengujian hero 3D memakai render software di sandbox; belum diuji di perangkat fisik.
