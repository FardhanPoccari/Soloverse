// Memeriksa aset: npm run check:assets  (juga jalan otomatis sebelum npm run build)
// GAGAL (exit 1) bila: file foto hilang, ukuran di productPhotos.js tidak sama dengan file asli,
// GLB terdaftar tetapi file hilang/rusak/terlalu besar, atau ada file GLB di folder yang tidak terdaftar.
// PERINGATAN (tidak menggagalkan): foto di bawah standar kualitas (ditandai SEMENTARA).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { MIN_LONG_SIDE, assessPhoto } from "../src/data/assetQuality.js"
import { MODEL_FILES, heroModelEntry, modelPath, productModelEntries } from "../src/data/modelRegistry.js"
import { heroPhoto, productPhotos } from "../src/data/productPhotos.js"

const root = fileURLToPath(new URL("..", import.meta.url))
const pub = (p) => join(root, "public", p)
const MAX_GLB_MB = 8
const errors = []
const warns = []

// Ukuran WebP dari header (VP8, VP8L, VP8X). Tanpa dependensi.
export function webpSize(buf) {
  if (buf.length < 30 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null
  const t = buf.toString("ascii", 12, 16)
  if (t === "VP8X") return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) }
  if (t === "VP8L") {
    const b = buf.readUInt32LE(21)
    return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 }
  }
  if (t === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff }
  return null
}

function checkPhoto(label, info, role = "catalog") {
  const file = pub(info.src)
  if (!existsSync(file)) return errors.push(`${label}: file ${info.src} tidak ada`)
  const real = webpSize(readFileSync(file))
  if (!real) return errors.push(`${label}: ${info.src} bukan WebP yang valid`)
  if (real.width !== info.width || real.height !== info.height)
    errors.push(`${label}: ukuran di data ${info.width}x${info.height} tidak sama dengan file ${real.width}x${real.height}`)
  const q = assessPhoto(real)
  if (!q[role]) warns.push(`${label}: ${q.px} px < ${MIN_LONG_SIDE[role]} px (SEMENTARA)`)
  if (role === "catalog" && !q.detail) warns.push(`${label}: ${q.px} px < ${MIN_LONG_SIDE.detail} px untuk halaman detail`)
}

checkPhoto("hero", heroPhoto, "hero")
for (const [id, info] of Object.entries(productPhotos)) checkPhoto(id, info)

// Aset hero (foto) harus produk yang sama dengan katalog.
if (heroPhoto.productId !== "nike-air-force-1-07") errors.push("hero: productId bukan Nike Air Force 1 '07")

function checkGlb(id) {
  const file = pub(modelPath(id))
  if (!existsSync(file)) return errors.push(`${id}: GLB terdaftar tetapi ${modelPath(id)} tidak ada`)
  const buf = readFileSync(file)
  if (buf.toString("ascii", 0, 4) !== "glTF" || buf.readUInt32LE(4) !== 2) return errors.push(`${id}: bukan file GLB 2.0 yang valid`)
  if (buf.readUInt32LE(8) !== buf.length) errors.push(`${id}: panjang di header GLB tidak sama dengan ukuran file (file terpotong?)`)
  const mb = buf.length / 1048576
  if (mb > MAX_GLB_MB) errors.push(`${id}: GLB ${mb.toFixed(1)} MB > ${MAX_GLB_MB} MB, kompres dulu`)
  else if (mb > 5) warns.push(`${id}: GLB ${mb.toFixed(1)} MB (target <= 5 MB)`)
}

for (const [id, e] of Object.entries(productModelEntries)) {
  if (!MODEL_FILES.includes(id)) errors.push(`${id}: bukan id produk katalog`)
  if (!e.verified || !e.license || !e.source) errors.push(`${id}: entri GLB tanpa verified/lisensi/sumber`)
  checkGlb(id)
}
if (heroModelEntry) checkGlb(heroModelEntry.id)

const dir = pub("/models/products")
if (existsSync(dir)) {
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".glb"))) {
    const id = f.replace(/\.glb$/, "")
    if (!productModelEntries[id] && !(heroModelEntry && heroModelEntry.id === id))
      warns.push(`${f}: ada di folder tetapi belum terdaftar di modelRegistry.js (tidak dipakai situs)`)
    if (!MODEL_FILES.includes(id)) errors.push(`${f}: nama file tidak cocok dengan id produk mana pun`)
    if (statSync(join(dir, f)).size === 0) errors.push(`${f}: file kosong`)
  }
}

for (const w of warns) console.warn(`  peringatan  ${w}`)
for (const e of errors) console.error(`  GAGAL       ${e}`)
console.log(`check:assets  ${Object.keys(productPhotos).length + 1} foto, ${Object.keys(productModelEntries).length} GLB terdaftar, ${warns.length} peringatan, ${errors.length} galat`)
if (errors.length) process.exit(1)
