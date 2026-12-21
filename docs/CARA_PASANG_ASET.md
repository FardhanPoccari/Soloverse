# Cara memasang foto dan model 3D asli

## Foto (standar: sisi terpanjang hero 1600 px, katalog 1200 px, detail 1600 px)
1. Siapkan foto milik sendiri atau berlisensi. Satu file 1600 px sudah cukup untuk hero, katalog, dan detail.
2. Ubah ke WebP (mis. squoosh.app, kualitas 80-85). Jangan memperbesar foto kecil dan jangan pakai AI.
3. Timpa `public/images/products/<id>.webp` (hero: `public/images/hero/featured-sneaker.webp`).
4. Di `src/data/productPhotos.js` ubah `width`, `height`, `source`, `license` entri itu.
5. `npm run check:assets` (cek ukuran data = ukuran file, tanda SEMENTARA), lalu `npm run manifest`.
Label "Foto sementara" di halaman detail hilang otomatis saat file >= 1200 px.

## Model 3D (GLB)
1. Model harus sepatu yang sama dengan produknya, berlisensi, target <= 5 MB.
2. Simpan sebagai `public/models/products/<id>.glb` (12 nama: lihat `MODEL_FILES` di `src/data/modelRegistry.js`).
3. Daftarkan di `src/data/modelRegistry.js` (`productModelEntries`) dengan `source`, `license`, `verified: true`.
4. Untuk hero: isi `heroModelEntry` (hanya Nike Air Force 1 '07). Tanpa itu hero memakai foto.
5. `npm run check:assets` memeriksa file, header GLB 2.0, dan ukuran. `npm run build` menjalankannya otomatis dan berhenti jika ada galat.
