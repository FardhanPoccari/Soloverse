# CATATAN TAHAP 9 — Framing Hero 3D, Interaksi, Audit Foto

## Yang diubah

| File | Perubahan |
|---|---|
| `src/three/modelUtils.js` | Fungsi baru `fitDistance` dan `buildFitTable`: jarak kamera dihitung dari **bounding box model sebenarnya** dan rasio kanvas, bukan perkiraan tetap |
| `src/three/HeroModelCanvas.jsx` | Framing adaptif per sudut putar (sepatu selalu utuh, ukuran proporsional), batas zoom 0,88x sampai 1,7x, Reset kembali ke putaran terdekat (tidak berputar balik berkali-kali) |
| `src/three/ProductViewerCanvas.jsx` | Jarak awal viewer memakai `fitDistance` (bounding box), bukan bola pembatas |
| `src/components/Hero.jsx` | Kartu hero dibatasi GSAP agar selalu berada di dalam layar dan di bawah navbar pada semua scene (skala dan posisi dikecilkan bila perlu) |
| `scripts/check-image-quality.mjs`, `package.json` | `npm run check:images` membuat `docs/AUDIT_FOTO_KATALOG.md` |
| `ASSET_MANIFEST.md` | Dibuat ulang |

## Cara kerja framing
1. Setelah GLB dimuat, ukuran dan pusatnya dihitung (`computeFit`).
2. Untuk setiap sudut putar (0 sampai 180 derajat, bentuk simetris) dan beberapa ketinggian kamera, dicari jarak kamera terdekat yang membuat **8 sudut bounding box** tetap di dalam 80% kanvas.
3. Setiap frame, jarak diambil dari tabel itu sesuai sudut kamera saat ini (diinterpolasi dan dihaluskan). Hasilnya sepatu tidak pernah keluar dari kanvas, dan tetap besar saat dilihat dari sudut yang memendek.
4. Tabel dihitung ulang hanya saat model atau ukuran kanvas berubah (resize), jadi proporsi tetap benar di desktop, tablet, dan HP.
5. GSAP hanya menggerakkan kartu (posisi, skala, rotasi kecil). Kamera dan putaran dikendalikan Three.js. Keduanya tidak menulis ke properti yang sama.

## Audit foto katalog: hasil
`npm run check:images`: **0 dari 13 foto memenuhi 1200 x 1200 px.** Semua file masih berukuran kecil (sisi terpanjang 128 sampai 368 px, 2 sampai 15 KB). Detail ada di `AUDIT_FOTO_KATALOG.md`.
- Foto tidak diperbesar, tidak diproses AI, dan tidak diganti. Foto yang ada tetap dipakai apa adanya.
- Foto tidak boleh disebut HD sampai file pengganti beresolusi sesuai standar tersedia.
- Foto hero fallback (`images/hero/featured-sneaker.webp`) juga 185 x 185 px. Hero memakai model 3D, jadi foto ini hanya dipakai jika GLB gagal dimuat atau perangkat tanpa WebGL.

### Foto yang perlu disediakan (12 produk)
Ganti file dengan nama yang sama di `public/images/products/` (WebP, minimal 1200 x 1200 px, latar putih atau abu-abu sangat terang, sepatu utuh dan terpusat dengan margin yang konsisten, tanpa gambar AI), lalu jalankan `npm run check:images`.
nike-air-force-1-07, nike-dunk-low, adidas-samba-og, adidas-gazelle-indoor, new-balance-530, new-balance-9060, puma-palermo, puma-suede, asics-gel-kayano-14, asics-gel-nyc, converse-chuck-70, converse-chuck-taylor-all-star.
Pastikan Anda berhak memakai foto tersebut (milik sendiri atau berlisensi).

## Catatan model 3D
Model hero dan viewer adalah "Nike Air force 1" karya freemen (CC-BY 4.0, Sketchfab). **Warnanya biru muda dan putih**, sedangkan Air Force 1 '07 yang umum dijual berwarna putih polos. Atribusi sudah tampil di situs; teks "warna model belum tentu sama dengan varian yang dijual" sudah ada. Warna model tidak diubah.

## Pengujian (sandbox Chromium tanpa GPU)
- Hero desktop 1180x740, tablet 820x1180, HP 390x844: seluruh sepatu terlihat di pose awal dan saat scroll.
- Uji otomatis piksel tepi kanvas pada pose awal, drag ~120 derajat, drag + pitch, dan zoom-in maksimum: tidak ada piksel sepatu yang menyentuh tepi kanvas (angka dasar 48 piksel konstan berasal dari teks headline yang tumpang di area kanvas).
- Reset: selisih gambar terhadap pose awal turun dari 26,5 menjadi 10,6 setelah Reset (sisa selisih berasal dari animasi floating). Pengujian ini tidak sepresisi uji tepi.
- Viewer halaman detail Nike Air Force 1: model termuat, console bersih.
- Regresi 34 pemeriksaan (katalog, wishlist, keranjang, persistensi, checkout demo, aksesibilitas axe, dst.): 34 lulus.
- `npm run build` lolos.

## Belum diuji
- FPS dan rasa gerak pada GPU nyata, Windows 10/11, dan browser HP fisik.
- Touch drag pada perangkat sentuh nyata (hanya emulasi viewport sentuh).
- Peringatan konsol `Couldn't load preload assets` muncul hanya pada konteks tanpa WebGL di sandbox, tidak berasal dari bundle.
