// Utilitas akun pengguna lokal (tanpa backend).
// Seluruh data akun dan sesi hanya disimpan di browser perangkat ini untuk simulasi UI akun.

export const AUTH_LIMITS = {
  name: 60,
  email: 80,
  phone: 20,
  password: 64,
  address: 300,
  province: 40,
  city: 60,
  district: 60,
  postal: 5,
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "")

export const normalizeEmail = (email) => str(email, AUTH_LIMITS.email).toLowerCase()

// Hash deterministik ringan untuk simulasi lokal agar kata sandi tidak tersimpan polos di localStorage.
export function hashLocalPassword(password, salt = "sv-local") {
  const input = `${salt}:${String(password ?? "")}`
  let h1 = 0x811c9dc5
  let h2 = 0x9e3779b9
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i)
    h1 ^= c
    h1 = Math.imul(h1, 0x01000193)
    h2 ^= c + i
    h2 = Math.imul(h2, 0x85ebca6b)
  }
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`
}

export function validateLogin(values = {}) {
  const errors = {}
  const email = normalizeEmail(values.email)
  const password = String(values.password ?? "")

  if (!email) errors.email = "Masukkan alamat email kamu."
  else if (!EMAIL_RE.test(email)) errors.email = "Format alamat email belum benar, contoh: nama@email.com."

  if (!password) errors.password = "Masukkan kata sandi kamu."
  else if (password.length < 6) errors.password = "Kata sandi minimal 6 karakter."

  return errors
}

export function validateRegister(values = {}) {
  const errors = {}
  const name = str(values.name, 200)
  const email = normalizeEmail(values.email)
  const phoneRaw = String(values.phone ?? "").trim()
  const phoneDigits = phoneRaw.replace(/\D/g, "")
  const password = String(values.password ?? "")
  const confirmPassword = String(values.confirmPassword ?? "")

  if (name.length < 2) errors.name = "Isi nama lengkap minimal 2 huruf."
  else if (name.length > AUTH_LIMITS.name) errors.name = `Nama maksimal ${AUTH_LIMITS.name} karakter.`

  if (!email) errors.email = "Masukkan alamat email aktif."
  else if (!EMAIL_RE.test(email)) errors.email = "Format alamat email belum benar, contoh: nama@email.com."

  if (phoneRaw) {
    if (/[^\d\s+\-().]/.test(phoneRaw)) errors.phone = "Nomor WhatsApp hanya boleh berisi angka, contoh: 081234567890."
    else if (phoneDigits.length < 9 || phoneDigits.length > 15) errors.phone = "Nomor WhatsApp harus terdiri dari 9 hingga 15 angka."
  }

  if (!password) errors.password = "Buat kata sandi minimal 6 karakter."
  else if (password.length < 6) errors.password = "Kata sandi minimal 6 karakter."
  else if (password.length > AUTH_LIMITS.password) errors.password = `Kata sandi maksimal ${AUTH_LIMITS.password} karakter.`

  if (!confirmPassword) errors.confirmPassword = "Ulangi kata sandi untuk konfirmasi."
  else if (confirmPassword !== password) errors.confirmPassword = "Konfirmasi kata sandi tidak cocok."

  return errors
}

export function validateForgotEmail(values = {}) {
  const errors = {}
  const email = normalizeEmail(values.email)
  if (!email) errors.email = "Masukkan alamat email yang terdaftar."
  else if (!EMAIL_RE.test(email)) errors.email = "Format alamat email belum benar, contoh: nama@email.com."
  return errors
}

export function validateResetPassword(values = {}) {
  const errors = {}
  const password = String(values.password ?? "")
  const confirmPassword = String(values.confirmPassword ?? "")

  if (!password) errors.password = "Masukkan kata sandi baru."
  else if (password.length < 6) errors.password = "Kata sandi baru minimal 6 karakter."
  else if (password.length > AUTH_LIMITS.password) errors.password = `Kata sandi maksimal ${AUTH_LIMITS.password} karakter.`

  if (!confirmPassword) errors.confirmPassword = "Konfirmasi kata sandi baru kamu."
  else if (confirmPassword !== password) errors.confirmPassword = "Konfirmasi kata sandi tidak cocok."

  return errors
}

export function validateProfile(values = {}) {
  const errors = {}
  const name = str(values.name, 200)
  const email = normalizeEmail(values.email)
  const phoneRaw = String(values.phone ?? "").trim()
  const phoneDigits = phoneRaw.replace(/\D/g, "")
  const address = str(values.address, 1000)
  const postal = str(values.postal, 20)

  if (name.length < 2) errors.name = "Isi nama lengkap minimal 2 huruf."
  else if (name.length > AUTH_LIMITS.name) errors.name = `Nama maksimal ${AUTH_LIMITS.name} karakter.`

  if (!email) errors.email = "Alamat email wajib diisi."
  else if (!EMAIL_RE.test(email)) errors.email = "Format alamat email belum benar, contoh: nama@email.com."

  if (phoneRaw) {
    if (/[^\d\s+\-().]/.test(phoneRaw)) errors.phone = "Nomor WhatsApp hanya boleh berisi angka, contoh: 081234567890."
    else if (phoneDigits.length < 9 || phoneDigits.length > 15) errors.phone = "Nomor WhatsApp harus terdiri dari 9 hingga 15 angka."
  }

  if (address && address.length < 10) errors.address = "Alamat lengkap minimal 10 karakter jika diisi."
  else if (address.length > AUTH_LIMITS.address) errors.address = `Alamat maksimal ${AUTH_LIMITS.address} karakter.`

  if (postal && !/^\d{5}$/.test(postal)) errors.postal = "Kode pos harus terdiri dari 5 angka."

  return errors
}

export function sanitizeUser(raw) {
  if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || typeof raw.email !== "string") return null
  const email = normalizeEmail(raw.email)
  if (!EMAIL_RE.test(email)) return null
  return {
    id: str(raw.id, 40),
    name: str(raw.name, AUTH_LIMITS.name) || "Pengguna SOLEVERSE",
    email,
    phone: str(raw.phone, AUTH_LIMITS.phone),
    address: str(raw.address, AUTH_LIMITS.address),
    province: str(raw.province, AUTH_LIMITS.province),
    city: str(raw.city, AUTH_LIMITS.city),
    district: str(raw.district, AUTH_LIMITS.district),
    postal: str(raw.postal, AUTH_LIMITS.postal),
    verified: Boolean(raw.verified),
    verifiedAt: typeof raw.verifiedAt === "string" ? raw.verifiedAt : null,
    passwordHash: typeof raw.passwordHash === "string" ? raw.passwordHash : "",
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date().toISOString(),
  }
}

export function sanitizeUsersList(raw) {
  if (!Array.isArray(raw)) return []
  const seen = new Set()
  const out = []
  for (const item of raw) {
    const user = sanitizeUser(item)
    if (!user || seen.has(user.email)) continue
    seen.add(user.email)
    out.push(user)
  }
  return out
}

// Data publik user (tanpa passwordHash) yang diekspos ke UI.
export function toPublicUser(user) {
  if (!user) return null
  const { passwordHash: _, ...safe } = user
  return safe
}
