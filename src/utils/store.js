// Logika murni keranjang dan wishlist (tanpa React): validasi data tersimpan, reducer, dan perhitungan.
//
// Yang disimpan di localStorage hanya { productId, size, quantity }.
// Nama, brand, harga, dan foto selalu dibaca ulang dari products.js, sehingga data lama
// atau data yang diubah manual di browser tidak bisa memalsukan harga.
import { demoSizes, getProductById } from "../data/products.js"

export const MAX_QUANTITY = 10 // batas per baris keranjang (simulasi)

export const cartKey = (productId, size) => `${productId}__${size}`

const clampQuantity = (n) => Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(n)))

// Membersihkan data keranjang dari localStorage. Baris yang tidak valid dibuang,
// baris yang kembar (produk + ukuran sama) digabung.
export function sanitizeCart(raw) {
  if (!Array.isArray(raw)) return []
  const byKey = new Map()
  for (const row of raw) {
    if (!row || typeof row !== "object") continue
    const { productId, size, quantity } = row
    if (typeof productId !== "string" || !getProductById(productId)) continue
    if (typeof size !== "string" || !demoSizes.includes(size)) continue
    const qty = Number(quantity)
    if (!Number.isFinite(qty) || qty < 1) continue
    const key = cartKey(productId, size)
    const prev = byKey.get(key)
    byKey.set(key, { productId, size, quantity: clampQuantity((prev?.quantity ?? 0) + qty) })
  }
  return [...byKey.values()]
}

export function sanitizeWishlist(raw) {
  if (!Array.isArray(raw)) return []
  return [...new Set(raw.filter((id) => typeof id === "string" && getProductById(id)))]
}

// Reducer keranjang. Setiap baris: { productId, size, quantity }.
export function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const { productId, size } = action
      const qty = clampQuantity(action.quantity ?? 1)
      const key = cartKey(productId, size)
      const exists = state.some((r) => cartKey(r.productId, r.size) === key)
      if (exists) {
        // Produk + ukuran yang sama: tambah quantity, bukan baris baru.
        return state.map((r) =>
          cartKey(r.productId, r.size) === key ? { ...r, quantity: clampQuantity(r.quantity + qty) } : r,
        )
      }
      return [...state, { productId, size, quantity: qty }]
    }
    case "setQuantity":
      return state.map((r) =>
        cartKey(r.productId, r.size) === action.key ? { ...r, quantity: clampQuantity(action.quantity) } : r,
      )
    case "remove":
      return state.filter((r) => cartKey(r.productId, r.size) !== action.key)
    case "clear":
      return []
    case "replace":
      return sanitizeCart(action.rows)
    default:
      return state
  }
}

// Menggabungkan baris tersimpan dengan data produk terbaru dari products.js.
export function buildCartItems(rows) {
  return rows.map((r) => {
    const product = getProductById(r.productId)
    return {
      key: cartKey(r.productId, r.size),
      productId: r.productId,
      size: r.size,
      quantity: r.quantity,
      product,
      name: product.name,
      brand: product.brand,
      model: product.model,
      price: product.price,
      image: product.image,
      lineTotal: product.price * r.quantity,
    }
  })
}
