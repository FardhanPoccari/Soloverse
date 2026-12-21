// Akses localStorage yang aman: tidak error di lingkungan tanpa window, saat penyimpanan
// diblokir (mode privat, kuota penuh), atau saat isinya JSON rusak.

export const CART_KEY = "soleverse:cart:v1"
export const WISHLIST_KEY = "soleverse:wishlist:v1"
export const ORDERS_KEY = "soleverse:orders:v1"
export const CHECKOUT_KEY = "soleverse:checkout:v1" // isian formulir checkout (tanpa data pembayaran)
export const AUTH_USERS_KEY = "soleverse:users:v1" // akun pengguna lokal (simulasi tanpa backend)
export const AUTH_SESSION_KEY = "soleverse:session:v1" // sesi login aktif di browser
export const AUTH_ATTEMPTS_KEY = "soleverse:login-attempts:v1" // penghitung login gagal per email (sessionStorage)

function getStorage(type = "local") {
  try {
    if (typeof window === "undefined") return null
    return type === "session" ? window.sessionStorage ?? null : window.localStorage ?? null
  } catch {
    return null // mengakses storage bisa melempar error jika diblokir
  }
}

// Membaca dan mengurai JSON. Jika kosong, rusak, atau tidak bisa diakses: kembalikan fallback.
export function readJSON(key, fallback, type = "local") {
  const storage = getStorage(type)
  if (!storage) return fallback
  try {
    const raw = storage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

// Menulis JSON. Gagal menulis tidak boleh merusak aplikasi, jadi hanya mengembalikan false.
export function writeJSON(key, value, type = "local") {
  const storage = getStorage(type)
  if (!storage) return false
  try {
    storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeStorageItem(key, type = "local") {
  const storage = getStorage(type)
  if (!storage) return false
  try {
    storage.removeItem(key)
    return true
  } catch {
    return false
  }
}

// ---------- Data per akun ----------
// Keranjang, favorit, dan pesanan disimpan per akun: "<kunci dasar>:<userId>".
export const userKey = (baseKey, userId) => `${baseKey}:${userId}`

// Data lama (sebelum dipisah per akun) memakai kunci tanpa ID. Dipindahkan SEKALI ke akun pertama
// yang memuat data, lalu kunci lama dihapus supaya akun berikutnya tidak ikut mewarisinya.
export function migrateLegacyKeys(userId, baseKeys) {
  const storage = getStorage("local")
  if (!storage || !userId) return
  try {
    for (const base of baseKeys) {
      const raw = storage.getItem(base)
      if (raw === null) continue
      if (storage.getItem(userKey(base, userId)) === null) storage.setItem(userKey(base, userId), raw)
      storage.removeItem(base)
    }
  } catch {
    // storage diblokir atau penuh: data lama dibiarkan, aplikasi tetap jalan
  }
}
