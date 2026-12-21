import { useContext } from "react"
import { StoreContext } from "../context/StoreContext.jsx"

function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("Hook keranjang/wishlist harus dipakai di dalam StoreProvider")
  return ctx
}

// Drawer (panel samping) yang sedang terbuka: "cart", "wishlist", "orders", atau null.
export const useDrawer = () => useStore().ui
export const useStoreCart = () => useStore().cart
export const useStoreWishlist = () => useStore().wishlist
export const useStoreOrders = () => useStore().orders
