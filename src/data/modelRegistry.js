// Registri model 3D (GLB) asli. Kosong = belum ada GLB yang diverifikasi.
//
// Cara memasang model untuk satu produk:
//   1. Taruh file di public/models/products/<id-produk>.glb (nama file wajib sama dengan id).
//   2. Tambah entri di bawah dengan sumber dan lisensi yang BENAR. Isi verified: true hanya jika
//      model itu memang sepatu tersebut (bukan model generik) dan lisensinya mengizinkan pemakaian.
//   3. Jalankan: npm run check:assets  (memeriksa file, header GLB, dan ukuran).
// Entri tanpa verified: true diabaikan oleh situs.
//
// Contoh bentuk entri (JANGAN disalin tanpa file dan lisensi nyata):
//   "adidas-samba-og": { source: "nama pembuat / URL", license: "CC-BY 4.0", verified: true },
export const MODEL_FILES = [
  "nike-air-force-1-07",
  "nike-dunk-low",
  "adidas-samba-og",
  "adidas-gazelle-indoor",
  "new-balance-530",
  "new-balance-9060",
  "puma-palermo",
  "puma-suede",
  "asics-gel-kayano-14",
  "asics-gel-nyc",
  "converse-chuck-70",
  "converse-chuck-taylor-all-star",
]

const AF1_CREDIT = {
  source: "https://sketchfab.com/3d-models/nike-air-force-1-dc13b616608342909c798d57a313798f",
  license: "CC-BY 4.0",
  author: "freemen",
  title: "Nike Air force 1",
  verified: true,
}
export const productModelEntries = { "nike-air-force-1-07": AF1_CREDIT }

// Model untuk hero (hanya boleh model Nike Air Force 1 '07 asli). null = hero memakai foto.
export const heroModelEntry = { id: "nike-air-force-1-07", ...AF1_CREDIT } // contoh: { id: "nike-air-force-1-07", source: "...", license: "...", verified: true }

export const modelPath = (id) => `/models/products/${id}.glb`

export function resolveModel(id) {
  const e = productModelEntries[id]
  return e && e.verified === true && e.license && e.source ? { src: modelPath(id), source: e.source, license: e.license, author: e.author, title: e.title } : null
}

export function resolveHeroModel() {
  const e = heroModelEntry
  return e && e.verified === true && e.license && e.source && e.id === "nike-air-force-1-07" ? { src: modelPath(e.id), source: e.source, license: e.license, author: e.author, title: e.title } : null
}
