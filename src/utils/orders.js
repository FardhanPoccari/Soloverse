import { formatPrice } from "./catalog.js"
import { getProductById } from "../data/products.js"
import { storeConfig } from "../data/storeConfig.js"

// Pesanan dibuat dan disimpan HANYA di browser pengunjung (localStorage), bukan database online.
// Tidak ada backend: admin baru menerima pesanan jika pengunjung mengirimnya lewat WhatsApp.
// Tidak ada data kartu atau pembayaran.

export const MAX_ORDERS = 30
export const LIMITS = { name: 60, phone: 20, email: 80, address: 300, province: 40, city: 60, district: 60, postal: 5, note: 200 }
export const CUSTOMER_FIELDS = ["name", "phone", "email", "address", "province", "city", "district", "postal", "note"]

// STATUS PESANAN. Semua status di sini bersifat LOKAL (tersimpan di browser ini).
// Situs tidak punya backend, jadi tidak bisa tahu apakah admin sudah menerima atau memproses pesanan.
// Status 1 dan 2 diatur otomatis oleh tindakan pengunjung. Status 3 sampai 7 hanya catatan manual pengunjung.
export const ORDER_STATUSES = [
  { id: "menunggu_kirim", label: "Menunggu dikirim ke WhatsApp", manual: false },
  { id: "menunggu_konfirmasi", label: "Menunggu konfirmasi admin", manual: false },
  { id: "dikonfirmasi", label: "Pesanan dikonfirmasi", manual: true },
  { id: "diproses", label: "Diproses", manual: true },
  { id: "dikirim", label: "Dikirim", manual: true },
  { id: "selesai", label: "Selesai", manual: true },
  { id: "dibatalkan", label: "Dibatalkan", manual: true },
]
export const statusLabel = (id) => ORDER_STATUSES.find((s) => s.id === id)?.label ?? ORDER_STATUSES[0].label
const isStatus = (id) => ORDER_STATUSES.some((s) => s.id === id)

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "")

// Nomor ke format internasional untuk wa.me: hanya angka, awalan 0 menjadi 62.
export function normalizePhone(raw) {
  const digits = String(raw ?? "").replace(/\D/g, "")
  if (digits.startsWith("0")) return `62${digits.slice(1)}`
  return digits
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateCustomer(c) {
  const errors = {}
  const name = str(c.name, 200)
  const phoneRaw = String(c.phone ?? "").trim()
  const phoneDigits = phoneRaw.replace(/\D/g, "")
  const address = str(c.address, 1000)
  const email = str(c.email, 200)
  const postal = str(c.postal, 20)
  if (name.length < 2) errors.name = "Isi nama lengkap dengan minimal 2 huruf."
  else if (name.length > LIMITS.name) errors.name = `Nama maksimal ${LIMITS.name} karakter.`
  if (!phoneRaw) errors.phone = "Isi nomor WhatsApp agar admin bisa menghubungimu."
  else if (/[^\d\s+\-().]/.test(phoneRaw)) errors.phone = "Nomor hanya boleh berisi angka, contoh 081234567890."
  else if (phoneDigits.length < 9 || phoneDigits.length > 15) errors.phone = "Nomor WhatsApp harus 9 sampai 15 angka, contoh 081234567890."
  if (email && !EMAIL_RE.test(email)) errors.email = "Format email belum benar, contoh nama@email.com. Kosongkan jika tidak ingin mengisi."
  if (address.length < 10) errors.address = "Isi alamat lengkap (jalan, nomor, RT/RW) dengan minimal 10 karakter."
  else if (address.length > LIMITS.address) errors.address = `Alamat maksimal ${LIMITS.address} karakter.`
  if (str(c.province, 200).length < 2) errors.province = "Pilih provinsi."
  if (str(c.city, 200).length < 2) errors.city = "Isi kota atau kabupaten."
  if (str(c.district, 200).length < 2) errors.district = "Isi kecamatan."
  if (postal && !/^\d{5}$/.test(postal)) errors.postal = "Kode pos terdiri dari 5 angka. Kosongkan jika tidak tahu."
  if (str(c.note, 1000).length > LIMITS.note) errors.note = `Catatan maksimal ${LIMITS.note} karakter.`
  return errors
}

export function cleanCustomer(c = {}) {
  const out = {}
  for (const k of CUSTOMER_FIELDS) out[k] = str(c[k], LIMITS[k])
  return out
}

export function newOrderCode(now = new Date()) {
  const d = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`
  const rand = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4).padEnd(4, "X")
  return `SV-${d}-${rand}`
}

const toLines = (items) =>
  items.map((i) => ({ productId: i.productId, name: i.name, brand: i.brand ?? "", size: i.size, quantity: i.quantity, price: i.price }))
const totals = (lines) => ({
  count: lines.reduce((s, l) => s + l.quantity, 0),
  subtotal: lines.reduce((s, l) => s + l.price * l.quantity, 0),
})

// Pesanan "draf" untuk halaman ringkasan: belum disimpan, belum mengosongkan keranjang.
export function buildDraftOrder(items, customer, code = newOrderCode()) {
  const lines = toLines(items)
  return { id: code, createdAt: new Date().toISOString(), items: lines, ...totals(lines), customer: cleanCustomer(customer), status: "menunggu_kirim", sentAt: null }
}

// Mengubah draf menjadi pesanan yang disimpan. Isi keranjang disalin (snapshot) supaya riwayat tidak berubah.
export const createOrder = (draft, status = "menunggu_kirim") => {
  const now = new Date().toISOString()
  return {
    ...draft,
    status,
    sentAt: status === "menunggu_konfirmasi" ? now : null,
    // Catatan waktu setiap status yang pernah dicatat di perangkat ini (untuk timeline).
    statusLog: { menunggu_kirim: draft.createdAt ?? now, ...(status !== "menunggu_kirim" ? { [status]: now } : {}) },
  }
}

// Mencatat waktu perubahan status (dipakai markSent dan setStatus).
export const withStatus = (order, status, at = new Date().toISOString()) => ({
  ...order,
  status,
  statusLog: { ...(order.statusLog ?? {}), [status]: at },
})

// Membersihkan data dari localStorage: membuang entri rusak, melengkapi data pesanan versi lama.
const validDate = (v) => typeof v === "string" && !Number.isNaN(Date.parse(v))
function cleanLog(raw, sentAt) {
  const log = {}
  if (raw && typeof raw === "object") for (const st of ORDER_STATUSES) if (validDate(raw[st.id])) log[st.id] = raw[st.id]
  if (sentAt && !log.menunggu_konfirmasi) log.menunggu_konfirmasi = sentAt
  return log
}

export function sanitizeOrders(raw) {
  if (!Array.isArray(raw)) return []
  const out = []
  for (const o of raw) {
    if (!o || typeof o !== "object" || typeof o.id !== "string" || !Array.isArray(o.items)) continue
    const items = o.items
      .filter((i) => i && typeof i.productId === "string" && Number.isInteger(i.quantity) && i.quantity >= 1 && i.quantity <= 99 && Number.isFinite(i.price) && i.price >= 0)
      .map((i) => ({
        productId: i.productId,
        name: str(i.name, 120),
        brand: str(i.brand, 40) || getProductById(i.productId)?.brand || "",
        size: str(String(i.size ?? ""), 8),
        quantity: i.quantity,
        price: i.price,
      }))
    if (!items.length) continue
    const sentAt = typeof o.sentAt === "string" && !Number.isNaN(Date.parse(o.sentAt)) ? o.sentAt : null
    out.push({
      id: str(o.id, 24),
      createdAt: typeof o.createdAt === "string" && !Number.isNaN(Date.parse(o.createdAt)) ? o.createdAt : new Date(0).toISOString(),
      items,
      ...totals(items),
      customer: cleanCustomer(o.customer && typeof o.customer === "object" ? o.customer : {}),
      status: isStatus(o.status) ? o.status : sentAt ? "menunggu_konfirmasi" : "menunggu_kirim",
      sentAt,
      statusLog: cleanLog(o.statusLog, sentAt),
    })
  }
  return out.slice(0, MAX_ORDERS)
}

// Pesan WhatsApp. Teks mentah; pengodean dilakukan di whatsappUrl lewat encodeURIComponent.
export function buildOrderMessage(order, storeName = storeConfig.storeName) {
  const c = order.customer
  const dash = (v) => v || "-"
  const lines = order.items.flatMap((i, n) => [
    `${n + 1}. ${i.name}`,
    `   Merek: ${dash(i.brand)}`,
    `   Ukuran: EU ${i.size}`,
    `   Jumlah: ${i.quantity}`,
    `   Harga satuan: ${formatPrice(i.price)}`,
    `   Subtotal produk: ${formatPrice(i.price * i.quantity)}`,
    "",
  ])
  return [
    `Halo Admin ${storeName}!`,
    "",
    "Saya ingin melakukan pemesanan sneakers.",
    "",
    "DETAIL PESANAN",
    `Toko: ${storeName}`,
    `Kode Pesanan: ${order.id}`,
    `Tanggal Pesanan: ${formatOrderDate(order.createdAt)}`,
    "",
    ...lines,
    "RINGKASAN:",
    `Total Barang: ${order.count}`,
    `Subtotal Keseluruhan: ${formatPrice(order.subtotal)}`,
    storeConfig.pricesAreDemo ? "(Harga di situs masih simulasi/DEMO, mohon dikonfirmasi admin.)" : "",
    "Ongkos kirim: akan dikonfirmasi admin.",
    "",
    "DATA PEMESAN:",
    `Nama: ${c.name}`,
    `WhatsApp: ${c.phone}`,
    `Alamat Email: ${dash(c.email)}`,
    "",
    "ALAMAT PENGIRIMAN:",
    `${c.address}`,
    `Kecamatan: ${c.district}`,
    `Kota/Kabupaten: ${c.city}`,
    `Provinsi: ${dash(c.province)}`,
    `Kode Pos: ${dash(c.postal)}`,
    "",
    `Catatan: ${dash(c.note)}`,
    "",
    "Mohon konfirmasi ketersediaan produk, harga akhir, dan ongkos kirim.",
    "",
    "Terima kasih.",
  ].filter((l, i, a) => !(l === "" && a[i - 1] === "" )).join("\n")
}

// Tautan WhatsApp, atau null jika nomor toko belum diisi / tidak valid.
export function whatsappUrl(number, text) {
  const digits = normalizePhone(number) // nomor toko boleh ditulis 08xxx atau 62xxx
  if (digits.length < 9 || digits.length > 15 || !text) return null
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

export const formatOrderDate = (iso) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso))


// ---------- Timeline status (hanya tampilan; tidak mengubah status) ----------
// Urutan tahap sesuai alur toko. "dibatalkan" ditampilkan terpisah.
export const ORDER_FLOW = [
  { id: "dibuat", label: "Pesanan dibuat", icon: "clipboard", note: "Pesanan tersimpan di browser ini." },
  { id: "menunggu_konfirmasi", label: "Menunggu konfirmasi", icon: "clock", note: "Detail pesanan dibuka di WhatsApp untuk admin." },
  { id: "dikonfirmasi", label: "Pesanan dikonfirmasi", icon: "check", note: "Catatan manual: admin sudah mengonfirmasi stok dan harga." },
  { id: "diproses", label: "Sedang diproses", icon: "box", note: "Catatan manual: pesanan disiapkan." },
  { id: "dikirim", label: "Sedang dikirim", icon: "truck", note: "Catatan manual: paket dalam pengiriman." },
  { id: "selesai", label: "Pesanan selesai", icon: "flag", note: "Catatan manual: pesanan sudah diterima." },
]
const RANK = { menunggu_kirim: 0, menunggu_konfirmasi: 1, dikonfirmasi: 2, diproses: 3, dikirim: 4, selesai: 5 }

// Mengembalikan daftar tahap dengan state: "done" | "active" | "pending" | "cancelled", plus waktu bila tercatat.
export function buildTimeline(order) {
  const log = order.statusLog ?? {}
  const at = (id) => (id === "dibuat" ? log.menunggu_kirim ?? order.createdAt : log[id] ?? null)
  if (order.status === "dibatalkan") {
    return {
      cancelled: true,
      steps: [
        { ...ORDER_FLOW[0], state: "done", at: at("dibuat"), note: ORDER_FLOW[0].note },
        { id: "dibatalkan", label: "Pesanan dibatalkan", icon: "ban", state: "cancelled", at: log.dibatalkan ?? null, note: "Catatan manual: pesanan dibatalkan." },
      ],
    }
  }
  const rank = RANK[order.status] ?? 0
  const steps = ORDER_FLOW.map((st, i) => {
    let state = i <= rank ? "done" : "pending"
    if (i === rank && rank >= 1 && rank < 5) state = "active"
    if (rank === 0 && i === 1) state = "pending"
    let note = st.note
    if (i === 1 && rank === 0) note = "Belum dikirim. Kirim detail pesanan lewat WhatsApp lebih dulu."
    return { ...st, state, at: at(st.id), note }
  })
  return { cancelled: false, steps }
}

// Kelompok filter riwayat. "dikonfirmasi" ikut kelompok Diproses; "menunggu_kirim" ikut Menunggu konfirmasi.
export const ORDER_FILTERS = [
  { id: "semua", label: "Semua", match: () => true },
  { id: "menunggu", label: "Menunggu konfirmasi", match: (o) => o.status === "menunggu_kirim" || o.status === "menunggu_konfirmasi" },
  { id: "diproses", label: "Diproses", match: (o) => o.status === "dikonfirmasi" || o.status === "diproses" },
  { id: "dikirim", label: "Dikirim", match: (o) => o.status === "dikirim" },
  { id: "selesai", label: "Selesai", match: (o) => o.status === "selesai" },
  { id: "dibatalkan", label: "Dibatalkan", match: (o) => o.status === "dibatalkan" },
]
