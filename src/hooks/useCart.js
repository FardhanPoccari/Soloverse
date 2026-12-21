import { useStoreCart } from "./useStore.js"

// Keranjang bersama (satu state untuk seluruh aplikasi, lihat context/StoreContext.jsx).
// items    : baris { key, productId, size, quantity, name, brand, model, price, image, lineTotal }
// count    : total jumlah barang (jumlah quantity)
// subtotal : total harga DEMO
// addItem(productId, size, quantity = 1), removeItem(key), setQuantity(key, quantity), clear()
export function useCart() {
  return useStoreCart()
}
