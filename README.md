# SOLEVERSE

Toko sneaker multi-brand independen (demo). Bukan situs resmi Nike, Adidas, New Balance, Puma, ASICS, atau Converse.
Tagline: FIND YOUR NEXT ICON.

Dokumentasi lengkap ada di **`README_FINAL.md`**. Panduan hosting di **`DEPLOYMENT_GUIDE.md`**.

## Menjalankan

Perlu Node.js 22 atau lebih baru.

```bash
npm ci
npm run dev        # pengembangan, http://localhost:5173
npm run build      # hasil di dist/
npm run preview    # mencoba hasil build, http://localhost:4173
npm run manifest   # membuat ulang ASSET_MANIFEST.md
```

## Dokumen

| File | Isi |
|---|---|
| `README_FINAL.md` | Fitur, struktur, aturan data, cara memasang foto dan model 3D, batasan |
| `DEPLOYMENT_GUIDE.md` | Panduan Vercel dan Netlify, smoke test setelah deploy |
| `ASSET_MANIFEST.md` | Daftar foto dan model GLB yang tersedia dan yang perlu disediakan |
| `TESTING_FINAL.md` | Hasil pengujian akhir dan ukuran bundle |
| `TESTING_STAGE6.md`, `TESTING_STAGE7.md`, `TESTING_PHOTOS.md` | Hasil pengujian per tahap dan integrasi foto asli |
| `PROGRESS_STAGE6.md` | Catatan historis (sudah digantikan) |

## Keranjang dan pemesanan
Lihat `docs/FITUR_PESANAN.md`. Isi nomor WhatsApp toko di `src/data/storeConfig.js` agar tombol Kirim via WhatsApp aktif.


## Tahap 13 — Bahasa Indonesia dan SEO
Seluruh teks antarmuka kini berbahasa Indonesia dan SEO per halaman sudah aktif. Laporan: `docs/TAHAP_13_LAPORAN.md`. Cara mengaktifkan canonical dan sitemap setelah domain tersedia: `docs/SEO.md`.
