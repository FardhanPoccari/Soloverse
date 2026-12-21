// Memeriksa resolusi foto di public/images terhadap standar katalog (minimal 1200 x 1200 px, WebP).
// Hanya membaca ukuran asli file. Tidak mengubah, memperbesar, atau "memperbaiki" gambar.
// Jalankan: npm run check:images
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { join, extname } from "node:path"

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")
const MIN = 1200
const dirs = ["public/images/products", "public/images/hero"]

function webpSize(buf) {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null
  const fourcc = buf.toString("ascii", 12, 16)
  if (fourcc === "VP8 ") return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff }
  if (fourcc === "VP8L") {
    const b = buf.readUInt32LE(21)
    return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }
  }
  if (fourcc === "VP8X") return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) }
  return null
}

const rows = []
for (const d of dirs) {
  let files = []
  try {
    files = readdirSync(join(root, d)).filter((f) => extname(f).toLowerCase() === ".webp")
  } catch {
    continue
  }
  for (const f of files.sort()) {
    const path = join(root, d, f)
    const size = webpSize(readFileSync(path))
    const kb = Math.round(statSync(path).size / 1024)
    const ok = size && size.w >= MIN && size.h >= MIN
    rows.push({ file: `${d.replace("public/", "")}/${f}`, size, kb, ok })
  }
}

const lines = ["# AUDIT RESOLUSI FOTO", "", `Standar: WebP, minimal ${MIN} x ${MIN} px. Dibuat oleh \`npm run check:images\`.`, ""]
lines.push("| File | Resolusi | Ukuran | Memenuhi standar |", "|---|---|---|---|")
for (const r of rows) lines.push(`| \`${r.file}\` | ${r.size ? `${r.size.w} x ${r.size.h}` : "tidak terbaca"} | ${r.kb} KB | ${r.ok ? "ya" : "**belum**"} |`)
const pass = rows.filter((r) => r.ok).length
lines.push("", `Ringkasan: ${pass} dari ${rows.length} foto memenuhi standar.`, "")
writeFileSync(join(root, "docs", "AUDIT_FOTO_KATALOG.md"), lines.join("\n"))
for (const r of rows) console.log(`${r.ok ? "OK   " : "KECIL"} ${r.file}  ${r.size ? r.size.w + "x" + r.size.h : "?"}  ${r.kb}KB`)
console.log(`\n${pass}/${rows.length} foto memenuhi ${MIN}x${MIN}. Laporan: docs/AUDIT_FOTO_KATALOG.md`)
