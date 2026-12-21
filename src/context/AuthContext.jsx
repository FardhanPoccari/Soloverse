import { createContext, useCallback, useEffect, useMemo, useState } from "react"
import {
  AUTH_LIMITS,
  hashLocalPassword,
  normalizeEmail,
  sanitizeUsersList,
  toPublicUser,
  validateForgotEmail,
  validateLogin,
  validateProfile,
  validateRegister,
  validateResetPassword,
} from "../utils/auth.js"
import { AUTH_ATTEMPTS_KEY, AUTH_SESSION_KEY, AUTH_USERS_KEY, readJSON, removeStorageItem, writeJSON } from "../utils/storage.js"

// Konteks akun pengguna berbasis browser (simulasi lokal di localStorage/sessionStorage).
// Belum terhubung ke backend/database maupun layanan email sungguhan.
export const AuthContext = createContext(null)

const SIMULATED_DELAY_MS = 450

// Batas percobaan login: 5 kali salah berturut-turut untuk email yang sama dalam 10 menit
// mengunci login email itu selama 30 detik. Penghitung disimpan di sessionStorage.
const MAX_FAILED_LOGINS = 5
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000
const LOCK_MS = 30 * 1000

const readAttempts = () => {
  const all = readJSON(AUTH_ATTEMPTS_KEY, {}, "session")
  return all && typeof all === "object" && !Array.isArray(all) ? all : {}
}
const saveAttempts = (all) => {
  if (Object.keys(all).length) writeJSON(AUTH_ATTEMPTS_KEY, all, "session")
  else removeStorageItem(AUTH_ATTEMPTS_KEY, "session")
}
// Kembali berupa detik sisa penguncian (0 = boleh mencoba).
const lockSecondsLeft = (email) => {
  const rec = readAttempts()[email]
  const left = rec?.lockedUntil ? rec.lockedUntil - Date.now() : 0
  return left > 0 ? Math.ceil(left / 1000) : 0
}
const registerFailedLogin = (email) => {
  const all = readAttempts()
  const now = Date.now()
  let rec = all[email]
  // Jendela 10 menit habis, atau penguncian sebelumnya sudah lewat: mulai hitung dari awal.
  if (!rec || now - rec.first > ATTEMPT_WINDOW_MS || (rec.lockedUntil && rec.lockedUntil <= now)) rec = { count: 0, first: now }
  rec = { ...rec, count: rec.count + 1 }
  if (rec.count >= MAX_FAILED_LOGINS) rec.lockedUntil = now + LOCK_MS
  all[email] = rec
  saveAttempts(all)
}
const clearFailedLogins = (email) => {
  const all = readAttempts()
  delete all[email]
  saveAttempts(all)
}
const lockedMessage = (secs) => `Terlalu banyak percobaan. Coba lagi dalam ${secs} detik.`
const wait = (ms = SIMULATED_DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms))

function loadUsers() {
  return sanitizeUsersList(readJSON(AUTH_USERS_KEY, [], "local"))
}

function loadSession() {
  const local = readJSON(AUTH_SESSION_KEY, null, "local")
  if (local && typeof local.userId === "string") return { userId: local.userId, remember: true }
  const sess = readJSON(AUTH_SESSION_KEY, null, "session")
  if (sess && typeof sess.userId === "string") return { userId: sess.userId, remember: false }
  return null
}

function persistSession(session) {
  if (!session) {
    removeStorageItem(AUTH_SESSION_KEY, "local")
    removeStorageItem(AUTH_SESSION_KEY, "session")
    return
  }
  if (session.remember) {
    writeJSON(AUTH_SESSION_KEY, { userId: session.userId, remember: true }, "local")
    removeStorageItem(AUTH_SESSION_KEY, "session")
  } else {
    writeJSON(AUTH_SESSION_KEY, { userId: session.userId, remember: false }, "session")
    removeStorageItem(AUTH_SESSION_KEY, "local")
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers)
  const [session, setSession] = useState(loadSession)
  const [loggedOut, setLoggedOut] = useState(false)

  useEffect(() => {
    writeJSON(AUTH_USERS_KEY, users, "local")
  }, [users])

  useEffect(() => {
    persistSession(session)
  }, [session])

  // Sinkronisasi antar-tab dan bfcache browser agar status masuk/keluar selalu mutakhir.
  useEffect(() => {
    const sync = () => {
      setUsers(loadUsers())
      setSession(loadSession())
    }
    const onStorage = (e) => {
      if (e.key === AUTH_USERS_KEY) setUsers(loadUsers())
      if (e.key === AUTH_SESSION_KEY) setSession(loadSession())
    }
    const onPageShow = (e) => {
      if (e.persisted) sync()
    }
    window.addEventListener("storage", onStorage)
    window.addEventListener("pageshow", onPageShow)
    return () => {
      window.removeEventListener("storage", onStorage)
      window.removeEventListener("pageshow", onPageShow)
    }
  }, [])

  const currentUserRecord = useMemo(() => {
    if (!session?.userId) return null
    return users.find((u) => u.id === session.userId) ?? null
  }, [users, session])

  const user = useMemo(() => toPublicUser(currentUserRecord), [currentUserRecord])

  const login = useCallback(
    async ({ email, password, rememberMe = true }) => {
      const errs = validateLogin({ email, password })
      if (Object.keys(errs).length) {
        return { ok: false, fieldErrors: errs, error: "Periksa kembali alamat email dan kata sandi kamu." }
      }
      const cleanEmail = normalizeEmail(email)
      const lockedFor = lockSecondsLeft(cleanEmail)
      if (lockedFor > 0) return { ok: false, error: lockedMessage(lockedFor) }
      await wait()
      const latestUsers = loadUsers()
      const found = latestUsers.find((u) => u.email === cleanEmail)
      if (!found) {
        registerFailedLogin(cleanEmail)
        return { ok: false, error: "Akun dengan alamat email tersebut belum terdaftar di browser ini." }
      }
      if (found.passwordHash !== hashLocalPassword(password)) {
        registerFailedLogin(cleanEmail)
        return { ok: false, error: "Kata sandi yang kamu masukkan salah." }
      }
      clearFailedLogins(cleanEmail)
      setUsers(latestUsers)
      setLoggedOut(false)
      setSession({ userId: found.id, remember: Boolean(rememberMe) })
      return { ok: true, user: toPublicUser(found) }
    },
    [],
  )

  const register = useCallback(async ({ name, email, phone = "", password, confirmPassword, rememberMe = true }) => {
    const errs = validateRegister({ name, email, phone, password, confirmPassword })
    if (Object.keys(errs).length) {
      return { ok: false, fieldErrors: errs, error: "Lengkapi data pendaftaran dengan benar." }
    }
    await wait(550)
    const cleanEmail = normalizeEmail(email)
    const latestUsers = loadUsers()
    if (latestUsers.some((u) => u.email === cleanEmail)) {
      return {
        ok: false,
        fieldErrors: { email: "Alamat email ini sudah terdaftar." },
        error: "Alamat email ini sudah terdaftar. Silakan masuk atau gunakan email lain.",
      }
    }
    const now = new Date().toISOString()
    const newUser = {
      id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: String(name).trim().slice(0, AUTH_LIMITS.name),
      email: cleanEmail,
      phone: String(phone ?? "").trim().slice(0, AUTH_LIMITS.phone),
      address: "",
      province: "",
      city: "",
      district: "",
      postal: "",
      verified: false,
      verifiedAt: null,
      passwordHash: hashLocalPassword(password),
      createdAt: now,
      updatedAt: now,
    }
    const nextUsers = [newUser, ...latestUsers]
    setUsers(nextUsers)
    setLoggedOut(false)
    setSession({ userId: newUser.id, remember: Boolean(rememberMe) })
    return { ok: true, user: toPublicUser(newUser) }
  }, [])

  const logout = useCallback(() => {
    persistSession(null)
    setLoggedOut(true)
    setSession(null)
  }, [])

  const clearLogout = useCallback(() => setLoggedOut(false), [])

  const updateProfile = useCallback(
    async (patch) => {
      if (!currentUserRecord) return { ok: false, error: "Sesi akun tidak ditemukan. Silakan masuk kembali." }
      const errs = validateProfile(patch)
      if (Object.keys(errs).length) {
        return { ok: false, fieldErrors: errs, error: "Periksa kembali kolom profil yang masih bermasalah." }
      }
      await wait()
      const cleanEmail = normalizeEmail(patch.email)
      const latestUsers = loadUsers()
      const emailTaken = latestUsers.some((u) => u.email === cleanEmail && u.id !== currentUserRecord.id)
      if (emailTaken) {
        return {
          ok: false,
          fieldErrors: { email: "Alamat email ini sudah dipakai akun lain." },
          error: "Alamat email ini sudah dipakai akun lain.",
        }
      }
      const emailChanged = cleanEmail !== currentUserRecord.email
      const now = new Date().toISOString()
      const updated = {
        ...currentUserRecord,
        name: String(patch.name ?? "").trim().slice(0, AUTH_LIMITS.name),
        email: cleanEmail,
        phone: String(patch.phone ?? "").trim().slice(0, AUTH_LIMITS.phone),
        address: String(patch.address ?? "").trim().slice(0, AUTH_LIMITS.address),
        province: String(patch.province ?? "").trim().slice(0, AUTH_LIMITS.province),
        city: String(patch.city ?? "").trim().slice(0, AUTH_LIMITS.city),
        district: String(patch.district ?? "").trim().slice(0, AUTH_LIMITS.district),
        postal: String(patch.postal ?? "").trim().slice(0, AUTH_LIMITS.postal),
        verified: emailChanged ? false : currentUserRecord.verified,
        verifiedAt: emailChanged ? null : currentUserRecord.verifiedAt,
        updatedAt: now,
      }
      setUsers(latestUsers.map((u) => (u.id === currentUserRecord.id ? updated : u)))
      return {
        ok: true,
        user: toPublicUser(updated),
        message: emailChanged
          ? "Profil diperbarui. Karena alamat email berubah, silakan lakukan verifikasi email kembali."
          : "Perubahan profil berhasil disimpan di browser ini.",
      }
    },
    [currentUserRecord],
  )

  const verifyEmail = useCallback(async () => {
    if (!currentUserRecord) return { ok: false, error: "Silakan masuk terlebih dahulu." }
    await wait(500)
    const now = new Date().toISOString()
    const latestUsers = loadUsers()
    setUsers(latestUsers.map((u) => (u.id === currentUserRecord.id ? { ...u, verified: true, verifiedAt: now, updatedAt: now } : u)))
    return { ok: true, message: "Status email berhasil ditandai terverifikasi (simulasi lokal di browser)." }
  }, [currentUserRecord])

  const checkResetEmail = useCallback(async (email) => {
    const errs = validateForgotEmail({ email })
    if (Object.keys(errs).length) {
      return { ok: false, fieldErrors: errs, error: errs.email }
    }
    await wait()
    const cleanEmail = normalizeEmail(email)
    const latestUsers = loadUsers()
    const found = latestUsers.find((u) => u.email === cleanEmail)
    if (!found) {
      return { ok: false, error: "Alamat email tersebut tidak ditemukan pada akun yang tersimpan di browser ini." }
    }
    return { ok: true, email: cleanEmail, name: found.name }
  }, [])

  const resetPasswordLocal = useCallback(async ({ email, password, confirmPassword }) => {
    const errs = validateResetPassword({ password, confirmPassword })
    if (Object.keys(errs).length) {
      return { ok: false, fieldErrors: errs, error: "Periksa kembali kata sandi baru kamu." }
    }
    await wait(500)
    const cleanEmail = normalizeEmail(email)
    const latestUsers = loadUsers()
    const found = latestUsers.find((u) => u.email === cleanEmail)
    if (!found) {
      return { ok: false, error: "Akun tidak ditemukan. Ulangi dari langkah cek email." }
    }
    const now = new Date().toISOString()
    setUsers(
      latestUsers.map((u) =>
        u.id === found.id ? { ...u, passwordHash: hashLocalPassword(password), updatedAt: now } : u,
      ),
    )
    return { ok: true, message: "Kata sandi berhasil diperbarui secara lokal. Silakan masuk dengan kata sandi barumu." }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loggedOut,
      clearLogout,
      login,
      register,
      logout,
      updateProfile,
      verifyEmail,
      checkResetEmail,
      resetPasswordLocal,
    }),
    [user, loggedOut, clearLogout, login, register, logout, updateProfile, verifyEmail, checkResetEmail, resetPasswordLocal],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
