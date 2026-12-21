import { useStoreWishlist } from "./useStore.js"

// Wishlist bersama (satu state untuk seluruh aplikasi, lihat context/StoreContext.jsx).
// ids, products, count, has(id), toggle(id), remove(id)
export function useWishlist() {
  return useStoreWishlist()
}
