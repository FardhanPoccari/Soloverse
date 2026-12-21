import { useStoreOrders } from "./useStore.js"

// Pesanan bersama (satu state untuk seluruh aplikasi, lihat context/StoreContext.jsx).
// list : pesanan terbaru lebih dulu { id, createdAt, items, count, subtotal, customer, status, sentAt }
// count: jumlah pesanan
// placeOrder(draft, status), markSent(id), setStatus(id, status), removeOrder(id), clearOrders()
export function useOrders() {
  return useStoreOrders()
}
