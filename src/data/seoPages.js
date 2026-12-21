// Judul, deskripsi, dan data terstruktur setiap halaman. File ini murni data (tanpa DOM) sehingga dipakai
// dua kali: oleh React saat halaman dibuka (src/utils/seo.js) dan oleh skrip pasca-build
// (scripts/seo-postbuild.mjs) untuk menulis meta ke HTML statis.
import { brands } from "./brands.js"
import { products } from "./products.js"
import { siteConfig, absoluteUrl } from "./siteConfig.js"
import { storeConfig } from "./storeConfig.js"

export const HOME_SEO = {
  path: "/",
  title: "SOLEVERSE — Koleksi Sneakers Terbaru, Sepatu Kasual & Olahraga",
  description:
    "Jelajahi koleksi sneakers terbaru di SOLEVERSE. Temukan model sepatu sneakers kasual dan olahraga dari Nike, Adidas, New Balance, Puma, ASICS, dan Converse.",
}

const brandNames = brands.map((b) => b.name)
const listBrands = `${brandNames.slice(0, -1).join(", ")}, dan ${brandNames.at(-1)}`

// Bagian beranda yang punya alamat sendiri.
export const SECTION_SEO = {
  collection: {
    path: "/koleksi",
    title: "Koleksi Sneakers Terbaru & Model Sepatu Pilihan | SOLEVERSE",
    description:
      "Temukan beragam model sepatu sneakers kasual dan olahraga dari enam merek pilihan: Sneakers Nike, Adidas, New Balance, Puma, ASICS, dan Converse di SOLEVERSE.",
  },
  brands: {
    path: "/merek",
    title: "Merek Sneakers Pilihan: Nike, Adidas, New Balance & Lainnya | SOLEVERSE",
    description: `Kenali enam merek sneakers di SOLEVERSE: ${listBrands}. Pilih merek favoritmu dan jelajahi model sepatu kasual serta olahraga yang tersedia.`,
  },
  about: {
    path: "/tentang-kami",
    title: "Tentang SOLEVERSE — Toko & Katalog Sneakers Independen",
    description:
      "SOLEVERSE adalah ruang katalog dan toko sneakers independen untuk menjelajahi model sepatu kasual dan olahraga dengan tampilan interaktif 3D dan pemesanan mudah.",
  },
}

export const CHECKOUT_SEO = {
  path: "/checkout",
  title: "Checkout Pesanan — SOLEVERSE",
  description: "Isi data pengiriman dan tinjau pesanan sneakers kamu di SOLEVERSE sebelum dikirim ke admin lewat WhatsApp.",
  noindex: true,
}

export const ACCOUNT_SEO = [
  {
    path: "/masuk",
    title: "Masuk Akun — SOLEVERSE",
    description: "Masuk ke akun SOLEVERSE kamu untuk mengelola profil pengiriman dan ringkasan belanja sneakers.",
    noindex: true,
  },
  {
    path: "/daftar",
    title: "Daftar Akun — SOLEVERSE",
    description: "Buat akun SOLEVERSE untuk menyimpan alamat pengiriman dan memantau aktivitas belanja sneakers.",
    noindex: true,
  },
  {
    path: "/lupa-kata-sandi",
    title: "Lupa Kata Sandi — SOLEVERSE",
    description: "Atur ulang kata sandi akun lokal SOLEVERSE kamu.",
    noindex: true,
  },
  {
    path: "/akun",
    title: "Akun Saya — SOLEVERSE",
    description: "Kelola profil pengiriman, status verifikasi email, favorit, dan riwayat pesananmu di SOLEVERSE.",
    noindex: true,
  },
]

// Halaman produk: hanya memakai data yang benar-benar ada (nama, merek, foto, deskripsi).
// Tidak ada rating, ulasan, atau stok. Harga masuk ke data terstruktur HANYA jika sudah bukan harga simulasi.
export function productSeo(product, siteUrl = siteConfig.siteUrl) {
  const path = `/product/${product.id}`
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: product.brand },
    category: "Sneakers",
  }
  if (siteUrl) {
    jsonLd.url = absoluteUrl(path, siteUrl)
    if (product.image) jsonLd.image = absoluteUrl(product.image, siteUrl)
  }
  if (!storeConfig.pricesAreDemo) {
    jsonLd.offers = { "@type": "Offer", priceCurrency: "IDR", price: String(product.price) }
  }
  return {
    path,
    title: `${product.name} — Model Sepatu Sneakers | SOLEVERSE`,
    description: `Lihat detail ${product.name} di SOLEVERSE: foto produk, pilihan ukuran, simpan ke favorit, atau tambahkan ke keranjang. Harga contoh (DEMO).`,
    image: product.image ?? null,
    jsonLd,
  }
}

export function homeJsonLd(siteUrl = siteConfig.siteUrl) {
  const ld = { "@context": "https://schema.org", "@type": "WebSite", name: siteConfig.siteName, inLanguage: siteConfig.language }
  if (siteUrl) ld.url = absoluteUrl("/", siteUrl)
  return ld
}

// Semua halaman publik yang boleh diindeks (untuk sitemap dan meta statis).
export function publicPages(siteUrl = siteConfig.siteUrl) {
  return [
    { ...HOME_SEO, image: siteConfig.ogImagePath, jsonLd: homeJsonLd(siteUrl) },
    ...Object.values(SECTION_SEO).map((s) => ({ ...s, image: siteConfig.ogImagePath })),
    ...products.map((p) => productSeo(p, siteUrl)),
  ]
}
