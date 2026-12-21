import { createContext, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useAuth } from "../hooks/useAuth.js"
import { getProductById } from "../data/products.js"
import { CART_KEY, ORDERS_KEY, WISHLIST_KEY, migrateLegacyKeys, readJSON, userKey, writeJSON } from "../utils/storage.js"
import { MAX_ORDERS, createOrder, sanitizeOrders, withStatus } from "../utils/orders.js"
import {
  MAX_QUANTITY,
  buildCartItems,
  cartReducer,
  sanitizeCart,
  sanitizeWishlist,
} from "../utils/store.js"

// Satu sumber kebenaran untuk keranjang, wishlist, dan drawer yang sedang terbuka.
// Dipasang sekali di App.jsx. Navbar, ProductCard, ProductDetail, CartDrawer, dan WishlistDrawer
// membaca state yang sama lewat hook useCart, useWishlist, dan useDrawer.
export const StoreContext = createContext(null)

// Data disimpan per akun (kunci + userId). Tanpa akun (belum login / sudah keluar): selalu kosong.
const LEGACY_KEYS = [CART_KEY, WISHLIST_KEY, ORDERS_KEY]
const loadCart = (userId) => {
  if (!userId) return []
  migrateLegacyKeys(userId, LEGACY_KEYS)
  return sanitizeCart(readJSON(userKey(CART_KEY, userId), []))
}
const loadWishlist = (userId) => {
  if (!userId) return []
  migrateLegacyKeys(userId, LEGACY_KEYS)
  return sanitizeWishlist(readJSON(userKey(WISHLIST_KEY, userId), []))
}
const loadOrders = (userId) => {
  if (!userId) return []
  migrateLegacyKeys(userId, LEGACY_KEYS)
  return sanitizeOrders(readJSON(userKey(ORDERS_KEY, userId), []))
}

export function StoreProvider({ children }) {
  // Lazy initialization: localStorage dibaca sekali saat aplikasi dimulai.
  const { isAuthenticated, user } = useAuth()
  const userId = user?.id ?? null
  // Katalog terbuka untuk tamu, tetapi keranjang, favorit, dan pesanan milik akun. Tamu yang mencoba
  // memakainya diarahkan ke /masuk, lalu kembali ke halaman ini setelah login.
  const navigate = useNavigate()
  const location = useLocation()
  const guardRef = useRef({})
  guardRef.current = { navigate, location, userId }
  const requireLogin = useCallback((notice) => {
    const { navigate: go, location: loc } = guardRef.current
    go("/masuk", { state: { from: `${loc.pathname}${loc.search}`, notice } })
  }, [])
  const [rows, dispatch] = useReducer(cartReducer, userId, loadCart)
  const [wishIds, setWishIds] = useState(() => loadWishlist(userId))
  const [orderList, setOrderList] = useState(() => loadOrders(userId))
  // Akun berganti (masuk, keluar, ganti akun): muat ulang data akun itu. Dilakukan saat render,
  // sehingga data akun sebelumnya tidak pernah sempat tampil atau tertulis ke akun baru.
  const [ownerId, setOwnerId] = useState(userId)
  if (ownerId !== userId) {
    setOwnerId(userId)
    dispatch({ type: "replace", rows: loadCart(userId) })
    setWishIds(loadWishlist(userId))
    setOrderList(loadOrders(userId))
  }
  const [drawer, setDrawer] = useState(null) // "cart" | "wishlist" | "orders" | null
  const [toast, setToast] = useState(null) // pop-up "berhasil ditambahkan": { productId, name, size, qty, at } | null

  useEffect(() => {
    if (!isAuthenticated) {
      setDrawer(null)
      setToast(null)
    }
  }, [isAuthenticated])

  // Simpan setiap perubahan. Gagal menulis (kuota/mode privat) tidak menimbulkan error.
  useEffect(() => {
    if (userId) writeJSON(userKey(CART_KEY, userId), rows)
  }, [rows, userId])
  useEffect(() => {
    if (userId) writeJSON(userKey(WISHLIST_KEY, userId), wishIds)
  }, [wishIds, userId])
  useEffect(() => {
    if (userId) writeJSON(userKey(ORDERS_KEY, userId), orderList)
  }, [orderList, userId])

  // Tab lain mengubah data: ikuti, supaya dua tab tidak saling menimpa.
  useEffect(() => {
    const onStorage = (e) => {
      if (!userId) return
      if (e.key === userKey(CART_KEY, userId)) dispatch({ type: "replace", rows: loadCart(userId) })
      if (e.key === userKey(WISHLIST_KEY, userId)) setWishIds(loadWishlist(userId))
      if (e.key === userKey(ORDERS_KEY, userId)) setOrderList(loadOrders(userId))
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [userId])

  const items = useMemo(() => buildCartItems(rows), [rows])
  const count = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items])
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.lineTotal, 0), [items])

  const addItem = useCallback((productId, size, quantity = 1) => {
    if (!getProductById(productId) || !size) return false
    if (!guardRef.current.userId) {
      requireLogin("Masuk dulu untuk menambahkan sepatu ke keranjang.")
      return false
    }
    dispatch({ type: "add", productId, size, quantity })
    return true
  }, [requireLogin])
  const removeItem = useCallback((key) => dispatch({ type: "remove", key }), [])
  const setQuantity = useCallback((key, quantity) => dispatch({ type: "setQuantity", key, quantity }), [])
  const clear = useCallback(() => dispatch({ type: "clear" }), [])

  const cart = useMemo(
    () => ({ items, count, subtotal, maxQuantity: MAX_QUANTITY, addItem, removeItem, setQuantity, clear }),
    [items, count, subtotal, addItem, removeItem, setQuantity, clear],
  )

  const toggle = useCallback((id) => {
    if (!getProductById(id)) return
    if (!guardRef.current.userId) {
      requireLogin("Masuk dulu untuk menyimpan favorit.")
      return
    }
    setWishIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))
  }, [requireLogin])
  const remove = useCallback((id) => setWishIds((ids) => ids.filter((x) => x !== id)), [])

  const wishlist = useMemo(
    () => ({
      ids: wishIds,
      products: wishIds.map(getProductById).filter(Boolean),
      count: wishIds.length,
      has: (id) => wishIds.includes(id),
      toggle,
      remove,
    }),
    [wishIds, toggle, remove],
  )

  // Pesanan: disalin dari draf ringkasan (utils/orders.js). Disimpan di browser saja, bukan database online.
  const placeOrder = useCallback((draft, status = "menunggu_kirim") => {
    const order = createOrder(draft, status)
    setOrderList((list) => [order, ...list.filter((o) => o.id !== order.id)].slice(0, MAX_ORDERS))
    return order
  }, [])
  // Dipanggil saat pengunjung menekan tombol WhatsApp. Hanya mencatat bahwa tombol ditekan:
  // situs tidak bisa memastikan pesan terkirim, dan tidak pernah mengubah status menjadi "dikonfirmasi".
  const markSent = useCallback(
    (id) =>
      setOrderList((list) =>
        list.map((o) =>
          o.id === id
            ? { ...(o.status === "menunggu_kirim" ? withStatus(o, "menunggu_konfirmasi") : o), sentAt: new Date().toISOString() }
            : o,
        ),
      ),
    [],
  )
  // Status 3 sampai 7 adalah catatan manual pengunjung (bukan kabar dari admin).
  const setStatus = useCallback((id, status) => setOrderList((list) => list.map((o) => (o.id === id && o.status !== status ? withStatus(o, status) : o))), [])
  const removeOrder = useCallback((id) => setOrderList((list) => list.filter((o) => o.id !== id)), [])
  const clearOrders = useCallback(() => setOrderList([]), [])
  const orders = useMemo(
    () => ({ list: orderList, count: orderList.length, placeOrder, markSent, setStatus, removeOrder, clearOrders }),
    [orderList, placeOrder, markSent, setStatus, removeOrder, clearOrders],
  )

  // Membuka drawer otomatis menutup pop-up, supaya keduanya tidak tumpang tindih.
  const openDrawer = useCallback(
    (name) => {
      if (!guardRef.current.userId) {
        requireLogin("Masuk dulu untuk membuka keranjang, favorit, atau riwayat pesanan.")
        return
      }
      setToast(null)
      setDrawer(name)
    },
    [requireLogin],
  )
  const closeDrawer = useCallback(() => setDrawer(null), [])
  const notifyAdded = useCallback((info) => setToast({ ...info, at: Date.now() }), [])
  const dismissToast = useCallback(() => setToast(null), [])
  const ui = useMemo(
    () => ({ drawer, openDrawer, closeDrawer, toast, notifyAdded, dismissToast }),
    [drawer, openDrawer, closeDrawer, toast, notifyAdded, dismissToast],
  )

  const value = useMemo(() => ({ cart, wishlist, orders, ui }), [cart, wishlist, orders, ui])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}


