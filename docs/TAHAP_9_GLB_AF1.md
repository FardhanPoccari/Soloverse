# Integrasi model 3D Nike Air Force 1

## File yang diterima
`nike_air_force_1.gltf` (102 KB) + `nike_air_force_1.bin` (4,3 MB). Bukan GLB 40 MB. Draco, tekstur WebP 1K (8 tekstur), 122 mesh, 13 material, tanpa skeleton/animasi, lisensi CC-BY 4.0.

## Perubahan
- GLB dikemas ulang lossless: `public/models/products/nike-air-force-1-07.glb` (4,2 MB).
- Decoder Draco ikut project (`public/draco/gltf/`), tidak memakai CDN luar. Dipakai lewat `DRACO_PATH` di `src/three/ProductViewerCanvas.jsx`.
- `src/data/modelRegistry.js`: model didaftarkan (sumber, lisensi, penulis) untuk detail produk dan hero.
- Hero (`src/components/Hero.jsx`, `src/three/HeroModelCanvas.jsx`): mode GLB, lazy-load, drag/sentuh, zoom (+/-, Ctrl+scroll), Reset, kamera berputar mengikuti scroll, floating dari animasi GSAP yang sama, loading indicator, kembali ke foto bila gagal.
- Detail produk Nike Air Force 1: viewer 3D lengkap (putar otomatis, zoom, reset, keyboard) dengan atribusi.
- Produk lain tidak berubah: tetap foto, tanpa model Nike.
- Caption hero memakai teks model 3D saat mode GLB.

## Performa
- Three.js dan GLB hanya dimuat saat dibutuhkan (lazy); halaman non-3D tidak mengunduh keduanya.
- Tekstur 1K tidak dikompres tambahan di desktop (batas 2048); di HP dibatasi 1024 oleh `optimizeTextures`.
- Model memakai ~665 ribu vertex (sekitar 1 juta segitiga); aman untuk desktop, bisa berat di HP lama. Jika perlu, kurangi poligon dengan alat seperti gltf-transform simplify.
