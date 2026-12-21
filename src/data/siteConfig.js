// Konfigurasi situs untuk SEO.
//
// DOMAIN: jangan diisi dengan domain karangan. Setelah situs dipublikasikan, isi lewat variabel lingkungan
// VITE_SITE_URL (misalnya di file .env.production atau pengaturan hosting), contoh:
//   VITE_SITE_URL=https://nama-domain-anda.com
// Selama kosong: canonical, og:url, og:image, sitemap.xml, dan data terstruktur yang butuh alamat lengkap
// sengaja TIDAK dibuat, supaya tidak ada tautan palsu. Lihat docs/SEO.md.
const fromEnv = typeof import.meta !== "undefined" ? (import.meta.env?.VITE_SITE_URL ?? "") : ""

export const siteConfig = {
  siteName: "SOLEVERSE",
  siteUrl: String(fromEnv).trim().replace(/\/+$/, ""),
  locale: "id_ID",
  language: "id",
  // Gambar pratinjau (Open Graph) bawaan. Hanya dipakai bila siteUrl terisi. File kecil (foto contoh),
  // idealnya diganti gambar 1200 x 630 px milik toko.
  ogImagePath: "/images/hero/featured-sneaker.webp",
}

// Alamat lengkap dari path, atau "" bila domain belum diisi.
export const absoluteUrl = (path, base = siteConfig.siteUrl) => (base ? `${base}${path}` : "")
