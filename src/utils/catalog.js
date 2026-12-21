// Logika katalog (tanpa React): mencari, memfilter, dan mengurutkan produk.
import { categories } from "../data/categories.js"

export const SORT_OPTIONS = [
  { id: "default", label: "Urutan toko" },
  { id: "price-asc", label: "Harga termurah" },
  { id: "price-desc", label: "Harga tertinggi" },
  { id: "name-asc", label: "Nama A-Z" },
]

export const DEFAULT_FILTERS = { brand: null, category: null, query: "", sort: "default" }

const categoryLabel = Object.fromEntries(categories.map((c) => [c.id, c.label]))
export const getCategoryLabel = (id) => categoryLabel[id] ?? ""

// Menyamakan teks: huruf kecil, tanpa aksen, tanda baca menjadi spasi.
// Contoh: "Air Force 1 '07" dan "air force 1 07" dianggap sama.
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

// Semua kata yang diketik harus ada di nama produk, model, atau brand.
export function matchesQuery(product, query) {
  const tokens = normalize(query).split(" ").filter(Boolean)
  if (tokens.length === 0) return true
  const haystack = normalize(`${product.brand} ${product.model} ${product.name}`)
  return tokens.every((t) => haystack.includes(t))
}

export function filterProducts(list, { brand, category, query }) {
  return list.filter(
    (p) =>
      (!brand || p.brandId === brand) &&
      (!category || p.category === category) &&
      matchesQuery(p, query),
  )
}

export function sortProducts(list, sort) {
  const copy = [...list]
  if (sort === "price-asc") copy.sort((a, b) => a.price - b.price)
  else if (sort === "price-desc") copy.sort((a, b) => b.price - a.price)
  else if (sort === "name-asc") copy.sort((a, b) => a.name.localeCompare(b.name, "id"))
  return copy
}

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
})

export const formatPrice = (value) => rupiah.format(value).replace(/\s/g, "")

export const hasActiveFilters = (f) => Boolean(f.brand || f.category || f.query.trim() || f.sort !== "default")
