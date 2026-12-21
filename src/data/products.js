import { storeConfig } from "./storeConfig.js"
import { brands } from "./brands.js"
import { categories } from "./categories.js"
import { productPhotos } from "./productPhotos.js"
import { assessPhoto } from "./assetQuality.js"
import { resolveModel } from "./modelRegistry.js"

// 12 produk awal, dua per brand. Nama model adalah model nyata.
//
// ATURAN DATA:
// - Harga di bawah ini adalah angka CONTOH (DEMO), bukan harga resmi brand maupun toko.
//   Selama priceIsDemo: true, kartu produk menampilkan label DEMO.
//   Setelah harga diverifikasi, isi price yang benar di daftar ini, lalu ubah pricesAreDemo menjadi false di src/data/storeConfig.js.
// - Tidak ada spesifikasi, material, sejarah, atau klaim keaslian di sini. Jangan menambahkannya
//   tanpa sumber yang jelas.
// - FOTO: sumber datanya src/data/productPhotos.js (path, ukuran, alt, sumber, status izin).
//   image: null berarti foto belum ada dan kartu menampilkan placeholder yang jelas.
//   Jangan menambah entri di productPhotos.js sebelum file-nya benar-benar ada di public/images/products/.
//
// FIELD TAHAP 5 (semua dibaca halaman detail /product/:id):
// - gallery: foto tambahan setelah foto utama, berisi { src, alt, fallback? }.
//   Pakai WebP untuk src. fallback (opsional, JPG/PNG) dipakai browser lama.
//   Foto tidak boleh AI, dan tidak boleh foto model sepatu lain.
// - model3D: null berarti model 3D belum ada, dan halaman menampilkan keterangan "belum tersedia".
//   Jangan diisi di sini. Model dipasang lewat src/data/modelRegistry.js (file, sumber, lisensi),
//   lalu dicek dengan: npm run check:assets. Hanya model produk asli yang boleh, bukan model generik.
// - facts: informasi terverifikasi, berisi { label, value, source }. Kosongkan sampai ada
//   sumber resmi. Jangan menulis material, teknologi, atau sejarah tanpa sumber.
const raw = [
  { id: "nike-air-force-1-07", brandId: "nike", model: "Air Force 1 '07", category: "court", price: 1549000 },
  { id: "nike-dunk-low", brandId: "nike", model: "Dunk Low", category: "court", price: 1649000 },
  { id: "adidas-samba-og", brandId: "adidas", model: "Samba OG", category: "terrace", price: 1599000 },
  { id: "adidas-gazelle-indoor", brandId: "adidas", model: "Gazelle Indoor", category: "terrace", price: 1499000 },
  { id: "new-balance-530", brandId: "new-balance", model: "530", category: "running", price: 1699000 },
  { id: "new-balance-9060", brandId: "new-balance", model: "9060", category: "running", price: 2299000 },
  { id: "puma-palermo", brandId: "puma", model: "Palermo", category: "terrace", price: 1299000 },
  { id: "puma-suede", brandId: "puma", model: "Suede", category: "court", price: 1249000 },
  { id: "asics-gel-kayano-14", brandId: "asics", model: "GEL-KAYANO 14", category: "running", price: 2399000 },
  { id: "asics-gel-nyc", brandId: "asics", model: "GEL-NYC", category: "running", price: 2199000 },
  { id: "converse-chuck-70", brandId: "converse", model: "Chuck 70", category: "court", price: 1299000 },
  { id: "converse-chuck-taylor-all-star", brandId: "converse", model: "Chuck Taylor All Star", category: "court", price: 849000 },
]

const brandName = Object.fromEntries(brands.map((b) => [b.id, b.name]))

const categoryLabel = Object.fromEntries(categories.map((c) => [c.id, c.label]))
// Gaya kelompok (pengelompokan toko, bukan klaim resmi brand) untuk kalimat deskripsi.
const categoryStyle = { court: "sepatu kasual bergaya court", running: "sepatu olahraga dan lari", terrace: "sepatu kasual terrace klasik" }

export const products = raw.map((p) => {
  const brand = brandName[p.brandId]
  return {
    ...p,
    brand,
    name: `${brand} ${p.model}`,
    priceIsDemo: storeConfig.pricesAreDemo, // diatur di storeConfig.js
    // Foto utama dari productPhotos.js (hanya jika file-nya ada). image tetap string path agar kode lama tetap jalan.
    image: productPhotos[p.id]?.src ?? null,
    imageAlt: productPhotos[p.id]?.alt ?? `Foto ${brand} ${p.model}`,
    imageSize: productPhotos[p.id] ? { width: productPhotos[p.id].width, height: productPhotos[p.id].height } : null,
    imageSource: productPhotos[p.id]?.source ?? null,
    imageLicense: productPhotos[p.id]?.license ?? null,
    // Galeri sengaja kosong: hanya ada satu foto per produk. Jangan mengisi thumbnail palsu atau foto AI.
    gallery: [],
    // Terisi hanya jika GLB terdaftar, terverifikasi, dan berlisensi (lihat modelRegistry.js).
    model3D: resolveModel(p.id),
    // Kualitas foto terhadap standar (assetQuality.js). imageQuality.temporary = true: foto sementara.
    imageQuality: assessPhoto(productPhotos[p.id]),
    facts: [],
    // Deskripsi sengaja hanya memuat data yang sudah ada (brand, model, kategori toko).
    // Tidak ada klaim material, teknologi, atau sejarah.
    description: `Model ${p.model} dari ${brand} hadir dalam kategori ${categoryLabel[p.category]} di SOLEVERSE, cocok bagi kamu yang menyukai ${categoryStyle[p.category]}. Lihat foto produk, pilih ukuran, lalu simpan ke favorit atau tambahkan ke keranjang. Informasi spesifikasi resmi akan ditampilkan setelah terverifikasi.`,
  }
})

// Ukuran contoh untuk tampilan toko (DEMO). Belum terhubung ke data stok atau ukuran asli.
export const demoSizes = ["38", "39", "40", "41", "42", "43", "44", "45"]

export const getProductById = (id) => products.find((p) => p.id === id) ?? null
