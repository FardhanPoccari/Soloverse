// Membuat ASSET_MANIFEST.md dari src/data/products.js dan memeriksa file di public/.
// Jalankan: npm run manifest
import { existsSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { brands } from "../src/data/brands.js"
import { products } from "../src/data/products.js"
import { heroPhoto } from "../src/data/productPhotos.js"
import { MIN_LONG_SIDE, assessPhoto } from "../src/data/assetQuality.js"
import { heroModelEntry } from "../src/data/modelRegistry.js"

const brandName = (id) => brands.find((b) => b.id === id)?.name ?? id

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")
const onDisk = (p) => (p ? existsSync(join(root, "public", p)) : false)
const mark = (ok) => (ok ? "ada" : "belum ada")

const rows = products.map((p) => {
  const photo = p.image ? `${p.image} (${mark(onDisk(p.image))})` : "belum tersedia"
  const gallery = (p.gallery ?? []).length
  const glb = p.model3D?.src ? `${p.model3D.src} (${mark(onDisk(p.model3D.src))})` : "belum tersedia"
  return { p, photo, gallery, glb }
})

const havePhoto = rows.filter((r) => r.p.image && onDisk(r.p.image)).length
const haveGlb = rows.filter((r) => r.p.model3D?.src && onDisk(r.p.model3D.src)).length

const lines = []
lines.push("# ASSET MANIFEST — SOLEVERSE", "")
lines.push("Dibuat otomatis oleh `npm run manifest` dari `src/data/products.js` dan `src/data/productPhotos.js`. Jangan diedit manual.", "")
const tempCount = rows.filter((r) => r.p.imageQuality.temporary).length
lines.push(`Ringkasan: ${products.length} produk, foto utama tersedia ${havePhoto}/${products.length} (${tempCount} berstatus SEMENTARA karena di bawah ${MIN_LONG_SIDE.catalog} px), model GLB produk tersedia ${haveGlb}/${products.length}.`, "")
lines.push(`Standar sisi terpanjang: hero ${MIN_LONG_SIDE.hero} px, katalog ${MIN_LONG_SIDE.catalog} px, detail ${MIN_LONG_SIDE.detail} px. Tidak ada upscale; foto di bawah standar tetap dipakai sebagai pratinjau dan diberi label.`, "")
lines.push("## Status izin: BELUM DIVERIFIKASI", "")
lines.push("- **Semua** foto di bawah belum punya izin pemakaian yang terverifikasi. Jangan menyebutnya foto resmi berlisensi.")
lines.push("- 12 foto katalog berasal dari satu paket berkas yang disediakan pemilik toko (61189176-adidas-grey-Gazelle-Indoor-Halo-Night-Gum-Kh9695.zip), menggantikan semua foto lama. Publisher asli dan lisensi tidak diketahui. Resolusi bervariasi: 5 foto 1000 sampai 1600 px, 4 foto 474 sampai 683 px, 2 foto Nike hanya 320 x 400 px.")
lines.push("- Foto Nike Air Force 1 '07 (hero cadangan dan katalog) adalah satu berkas yang sama (nike-air-force-1-07.png dari paket baru), 320 x 400 px, sumber dan lisensi tidak tercatat.")
lines.push("- Tidak ada gambar AI. Tidak ada generative fill. File hanya dipotong dan dikonversi ke WebP tanpa mengubah warna, logo, atau detail sepatu.")
lines.push("- Beberapa foto adalah varian warna tertentu. Situs tidak mengklaim warna atau SKU; pastikan varian cocok sebelum menampilkan spesifikasi.")
lines.push("- Sebelum situs dipublikasikan ke hosting umum, ganti dengan foto milik sendiri atau berlisensi.", "")
lines.push("## Hero", "")
const heroOk = onDisk(heroPhoto.src)
lines.push(`- Berkas: \`${heroPhoto.src}\` (${mark(heroOk)}), ${heroPhoto.width} x ${heroPhoto.height} px`)
lines.push(`- Produk: Nike Air Force 1 '07 (foto produk, bukan model 3D)`)
lines.push(`- Sumber: ${heroPhoto.source}. Izin: ${heroPhoto.license}.`)
const hq = assessPhoto(heroPhoto)
lines.push(`- Kualitas: ${hq.px} px dari standar hero ${MIN_LONG_SIDE.hero} px. Status: ${hq.hero ? "memenuhi standar" : "FOTO SEMENTARA (tidak diperbesar, tidak di-upscale)"}.`)
lines.push(`- Mode hero: ${heroModelEntry ? "GLB (interaktif 3D), foto sebagai cadangan" : "foto (floating + parallax + reveal). Belum ada GLB Nike Air Force 1 '07 asli"}.`, "")
lines.push("## Foto katalog", "")
lines.push("| Brand | Model | ID | Foto utama | Ukuran | Standar katalog 1200 / detail 1600 | Foto galeri | Model GLB | Izin | Sumber |", "|---|---|---|---|---|---|---|---|---|---|")
for (const { p, photo, gallery, glb } of rows) {
  const size = p.imageSize ? `${p.imageSize.width}x${p.imageSize.height}` : "-"
  lines.push(`| ${brandName(p.brandId)} | ${p.model} | \`${p.id}\` | ${photo} | ${size} | ${p.imageQuality.catalog ? "ok" : "SEMENTARA"} / ${p.imageQuality.detail ? "ok" : "kurang"} | ${gallery} | ${glb} | ${p.imageLicense ?? "-"} | ${p.imageSource ?? "-"} |`)
}
lines.push("", "## Catatan tiap foto", "")
for (const { p } of rows) lines.push(`- **${p.name}**: ${p.imageAlt}`)
lines.push("", "## Aset yang masih dibutuhkan", "")
lines.push(`- Foto resolusi tinggi dan berlisensi: hero >= ${MIN_LONG_SIDE.hero} px, katalog >= ${MIN_LONG_SIDE.catalog} px, detail >= ${MIN_LONG_SIDE.detail} px (satu file 1600 px cukup untuk ketiganya), untuk seluruh 12 model.`)
lines.push("- Idealnya foto dengan latar transparan/bersih (cutout). Jangan memakai cutout berkualitas masker buruk.")
lines.push("- Foto tambahan (sudut lain) untuk galeri. Saat ini galeri sengaja 0 karena tidak ada file-nya.")
lines.push("- Model GLB asli per produk: `public/models/products/<id>.glb`, lalu daftarkan di `src/data/modelRegistry.js` dengan sumber dan lisensi. Target <= 5 MB per file. Prioritas: Nike Air Force 1 '07 (hero) dan Adidas Samba OG.")
lines.push("- (Keterangan lama:) Model GLB asli per produk (opsional). Tanpa GLB, halaman detail menampilkan foto dan keterangan bahwa model 3D belum tersedia.")
for (const { p } of rows) {
  const need = []
  if (!(p.image && onDisk(p.image))) need.push(`foto utama WebP: \`public/images/products/${p.id}.webp\``)
  if (need.length) lines.push(`- **${brandName(p.brandId)} ${p.model}**: ${need.join("; ")}`)
}
lines.push("", "## Aturan aset", "")
lines.push("- Foto harus milik Anda atau berlisensi untuk dipakai. Jangan memakai foto model sepatu lain.")
lines.push("- Jangan memakai gambar buatan AI dan mengklaimnya sebagai foto produk resmi.")
lines.push("- Jangan memasang model GLB generik sebagai model 3D produk asli.")
lines.push("- Format WebP. Foto utama sebaiknya sisi terpanjang sekitar 1600 px, galeri 1200 px, di bawah 200 KB per foto.")
lines.push("- Isi `alt` yang menjelaskan isi foto. Tambah entri di `src/data/productPhotos.js` hanya jika file-nya sudah ada.", "")
writeFileSync(join(root, "ASSET_MANIFEST.md"), lines.join("\n"))
const missing = rows.filter((r) => r.p.image && !onDisk(r.p.image)).length + (heroOk ? 0 : 1)
console.log(`ASSET_MANIFEST.md dibuat. Foto ${havePhoto}/${products.length}, GLB ${haveGlb}/${products.length}, hero ${heroOk ? "ada" : "TIDAK ADA"}.`)
if (missing) {
  console.error(`GAGAL: ${missing} file yang dirujuk tidak ditemukan.`)
  process.exit(1)
}
