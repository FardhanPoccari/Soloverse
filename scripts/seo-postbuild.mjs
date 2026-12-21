// Dijalankan otomatis setelah `npm run build` (npm "postbuild").
// Menulis meta SEO ke HTML statis per halaman, supaya crawler dan pratinjau tautan (WhatsApp, media sosial)
// yang TIDAK menjalankan JavaScript tetap melihat judul dan deskripsi yang benar:
//   dist/index.html, dist/koleksi/, dist/merek/, dist/tentang-kami/, dist/product/<id>/, dist/checkout/
// Juga menulis dist/robots.txt (+ baris Sitemap) dan dist/sitemap.xml, KHUSUS bila VITE_SITE_URL terisi.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const dist = join(root, "dist")

// Domain dari env atau .env.production / .env. Kosong = tidak ada URL lengkap yang dibuat.
function readSiteUrl() {
  if (process.env.VITE_SITE_URL) return process.env.VITE_SITE_URL.trim()
  for (const f of [".env.production", ".env"]) {
    const p = join(root, f)
    if (!existsSync(p)) continue
    const m = readFileSync(p, "utf8").match(/^\s*VITE_SITE_URL\s*=\s*(.*)$/m)
    if (m && m[1].trim()) return m[1].trim().replace(/^["']|["']$/g, "")
  }
  return ""
}
const siteUrl = readSiteUrl().replace(/\/+$/, "")
process.env.VITE_SITE_URL = siteUrl // dibaca siteConfig.js

const { HOME_SEO, CHECKOUT_SEO, ACCOUNT_SEO, publicPages } = await import("../src/data/seoPages.js")
const { siteConfig, absoluteUrl } = await import("../src/data/siteConfig.js")

if (!existsSync(join(dist, "index.html"))) {
  console.error("seo-postbuild: dist/index.html tidak ada. Jalankan `npm run build` dulu.")
  process.exit(1)
}
const template = readFileSync(join(dist, "index.html"), "utf8")
const BLOCK = /<!-- SEO:START[\s\S]*?<!-- SEO:END -->/
if (!BLOCK.test(template)) {
  console.error("seo-postbuild: penanda SEO:START/SEO:END tidak ditemukan di dist/index.html (komentar ikut terhapus saat build?).")
  process.exit(1)
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")
const metaTags = ({ title, description, path, image, jsonLd, noindex }) => {
  const url = path ? absoluteUrl(path, siteUrl) : ""
  const img = image ? absoluteUrl(image, siteUrl) : ""
  const out = [
    "<!-- SEO:START (dibuat oleh scripts/seo-postbuild.mjs) -->",
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
  ]
  if (noindex) out.push('<meta name="robots" content="noindex, nofollow" />')
  else if (url) out.push(`<link rel="canonical" href="${esc(url)}" />`, `<meta property="og:url" content="${esc(url)}" />`)
  if (img) out.push(`<meta property="og:image" content="${esc(img)}" />`, `<meta name="twitter:image" content="${esc(img)}" />`)
  if (jsonLd) out.push(`<script id="soleverse-jsonld" type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`)
  out.push("<!-- SEO:END -->")
  return out.join("\n    ")
}

function writePage(page, file) {
  const html = template.replace(BLOCK, metaTags(page))
  const target = join(dist, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, html)
}

const pages = publicPages(siteUrl)
// Beranda menimpa dist/index.html; halaman lain menjadi dist/<path>/index.html.
let count = 0
for (const page of pages) {
  const file = page.path === "/" ? "index.html" : join(page.path.replace(/^\//, ""), "index.html")
  writePage(page, file)
  count++
}
writePage(CHECKOUT_SEO, "checkout/index.html")
count++
for (const acc of ACCOUNT_SEO) {
  writePage(acc, join(acc.path.replace(/^\//, ""), "index.html"))
  count++
}

// robots.txt dan sitemap.xml
let robots = existsSync(join(root, "public", "robots.txt")) ? readFileSync(join(root, "public", "robots.txt"), "utf8") : "User-agent: *\nAllow: /\n"
if (siteUrl) {
  robots = robots.trimEnd() + `\n\nSitemap: ${siteUrl}/sitemap.xml\n`
  const urls = pages.map((p) => `  <url>\n    <loc>${esc(absoluteUrl(p.path, siteUrl))}</loc>\n  </url>`).join("\n")
  writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
}
writeFileSync(join(dist, "robots.txt"), robots)

console.log(`seo-postbuild: meta statis untuk ${count} halaman.`)
console.log(
  siteUrl
    ? `seo-postbuild: domain ${siteUrl} -> canonical, og:url, og:image, sitemap.xml (${pages.length} URL), dan Sitemap di robots.txt dibuat.`
    : "seo-postbuild: VITE_SITE_URL kosong -> canonical, og:url, og:image, dan sitemap.xml TIDAK dibuat (sengaja, tidak ada domain karangan). Lihat docs/SEO.md.",
)
