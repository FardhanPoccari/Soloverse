import { useEffect, useMemo, useState } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router"
import AccountFormField from "../components/AccountFormField.jsx"
import { useAuth } from "../hooks/useAuth.js"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"
import { AUTH_LIMITS, validateLogin } from "../utils/auth.js"
import { resolveHeroModel } from "../data/modelRegistry.js"

const INITIAL = { email: "", password: "", rememberMe: true }
const PUBLIC_PATHS = ["/masuk", "/daftar", "/lupa-kata-sandi"]

function resolveTarget(from) {
  if (typeof from !== "string" || !from.startsWith("/")) return "/"
  const pathOnly = from.split(/[?#]/)[0]
  return PUBLIC_PATHS.includes(pathOnly) ? "/" : from
}

export default function Login() {
  useDocumentTitle(
    "Masuk Akun — SOLEVERSE",
    "Masuk ke akun SOLEVERSE kamu untuk mengakses koleksi sneakers, profil pengiriman, dan pemesanan.",
    { noindex: true },
  )
  const { isAuthenticated, login, clearLogout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = resolveTarget(location.state?.from)
  const scrollTo = location.state?.scrollTo ?? null
  const redirectState = scrollTo ? { scrollTo } : undefined
  const infoNotice =
    location.state?.notice ||
    (location.state?.from ? "Silakan masuk terlebih dahulu untuk mengakses SOLEVERSE." : "")

  const [form, setForm] = useState(INITIAL)
  const [touched, setTouched] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const clientErrors = useMemo(() => validateLogin(form), [form])
  const mergedErrors = useMemo(() => ({ ...clientErrors, ...serverErrors }), [clientErrors, serverErrors])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
    clearLogout()
  }, [clearLogout])

  // Setelah halaman tampil dan browser idle, unduh chunk Three.js dan GLB hero lebih dulu (hanya mengisi cache
  // browser) supaya beranda cepat setelah login. Dilewati saat hemat data atau koneksi 2g.
  useEffect(() => {
    const conn = navigator.connection
    if (conn?.saveData || /2g$/.test(conn?.effectiveType ?? "")) return
    let idleId
    const run = () => {
      import("../three/HeroModelCanvas.jsx").catch(() => {})
      const glb = resolveHeroModel()
      if (glb) fetch(glb.src, { priority: "low" }).catch(() => {})
    }
    const timer = setTimeout(() => {
      if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(run, { timeout: 3000 })
      else run()
    }, 1500)
    return () => {
      clearTimeout(timer)
      if (idleId !== undefined) window.cancelIdleCallback?.(idleId)
    }
  }, [])

  if (isAuthenticated) return <Navigate to={redirectTo} replace state={redirectState} />

  const showError = (k) => (touched[k] ? mergedErrors[k] : "")
  const isValid = (k) => Boolean(touched[k] && !mergedErrors[k] && form[k])

  const onChange = (k) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value
    setForm((prev) => ({ ...prev, [k]: value }))
    setServerErrors((prev) => ({ ...prev, [k]: undefined }))
    setFormError("")
  }

  const onBlur = (k) => () => setTouched((prev) => (prev[k] ? prev : { ...prev, [k]: true }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setTouched({ email: true, password: true })
    setFormError("")

    const firstInvalid = ["email", "password"].find((k) => clientErrors[k])
    if (firstInvalid) {
      document.getElementById(`login-${firstInvalid}`)?.focus()
      return
    }

    setSubmitting(true)
    const res = await login(form)
    setSubmitting(false)

    if (!res.ok) {
      if (res.fieldErrors) setServerErrors(res.fieldErrors)
      setFormError(res.error || "Gagal masuk ke akun. Silakan periksa kembali data kamu.")
      return
    }
    navigate(redirectTo, { replace: true, state: redirectState })
  }

  return (
    <main id="main" className="auth-page">
      <div className="auth-glow" aria-hidden="true" />
      <div className="auth-shell">
        <section className="auth-card" aria-labelledby="login-title">
          <p className="eyebrow">AKSES MEMBER</p>
          <h1 id="login-title" className="auth-card__title">
            SELAMAT DATANG DI SOLEVERSE.
          </h1>
          <p className="auth-card__lead">
            Masuk ke akunmu untuk menjelajahi koleksi sneakers pilihan dan mengelola aktivitas belanjamu.
          </p>

          {infoNotice && (
            <p className="auth-alert auth-alert--info" role="status">
              {infoNotice}
            </p>
          )}

          {formError && (
            <p className="auth-alert auth-alert--error" role="alert">
              {formError}
            </p>
          )}

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            <AccountFormField
              id="login-email"
              name="email"
              label="Alamat Email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              maxLength={AUTH_LIMITS.email}
              value={form.email}
              onChange={onChange("email")}
              onBlur={onBlur("email")}
              error={showError("email")}
              valid={isValid("email")}
            />

            <AccountFormField
              id="login-password"
              name="password"
              label="Kata Sandi"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              maxLength={AUTH_LIMITS.password}
              value={form.password}
              onChange={onChange("password")}
              onBlur={onBlur("password")}
              error={showError("password")}
              valid={isValid("password")}
            />

            <div className="auth-row">
              <label className="acheck">
                <input
                  type="checkbox"
                  checked={form.rememberMe}
                  onChange={onChange("rememberMe")}
                />
                <span>Ingat Saya</span>
              </label>

              <Link className="auth-link" to="/lupa-kata-sandi" state={{ from: location.state?.from, scrollTo }}>
                Lupa Kata Sandi?
              </Link>
            </div>

            <button type="submit" className="btn btn--primary auth-submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? (
                <>
                  <span className="spinner" aria-hidden="true" /> MEMPROSES...
                </>
              ) : (
                "MASUK"
              )}
            </button>
          </form>

          <p className="auth-switch">
            Belum memiliki akun?{" "}
            <Link className="auth-link" to="/daftar" state={{ from: location.state?.from, scrollTo }}>
              Daftar sekarang.
            </Link>
          </p>

          <p className="auth-note" role="note">
            Mode simulasi lokal (pengembangan): data akun dan sesi disimpan di penyimpanan browser perangkat ini karena autentikasi server-side belum tersedia.
          </p>
        </section>
      </div>
    </main>
  )
}
