import { useEffect, useMemo, useState } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router"
import AccountFormField from "../components/AccountFormField.jsx"
import { useAuth } from "../hooks/useAuth.js"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"
import { AUTH_LIMITS, validateRegister } from "../utils/auth.js"

const INITIAL = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  rememberMe: true,
  agree: false,
}

const FIELDS = ["name", "email", "phone", "password", "confirmPassword"]
const PUBLIC_PATHS = ["/masuk", "/daftar", "/lupa-kata-sandi"]

function resolveTarget(from) {
  if (typeof from !== "string" || !from.startsWith("/")) return "/"
  const pathOnly = from.split(/[?#]/)[0]
  return PUBLIC_PATHS.includes(pathOnly) ? "/" : from
}

export default function Register() {
  useDocumentTitle(
    "Daftar Akun — SOLEVERSE",
    "Buat akun SOLEVERSE untuk mengakses katalog sneakers, menyimpan alamat pengiriman, dan mempercepat pemesanan.",
    { noindex: true },
  )
  const { isAuthenticated, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = resolveTarget(location.state?.from)
  const scrollTo = location.state?.scrollTo ?? null
  const redirectState = scrollTo ? { scrollTo } : undefined

  const [form, setForm] = useState(INITIAL)
  const [touched, setTouched] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const agreeError = submitted && !form.agree ? "Kamu perlu menyetujui Syarat & Ketentuan dan Kebijakan Privasi untuk mendaftar." : ""

  const clientErrors = useMemo(() => validateRegister(form), [form])
  const mergedErrors = useMemo(() => ({ ...clientErrors, ...serverErrors }), [clientErrors, serverErrors])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [])

  if (isAuthenticated) return <Navigate to={redirectTo} replace state={redirectState} />

  const showError = (k) => (touched[k] ? mergedErrors[k] : "")
  const isValid = (k, required = true) => Boolean(touched[k] && !mergedErrors[k] && (required || form[k]))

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
    setTouched(Object.fromEntries(FIELDS.map((k) => [k, true])))
    setSubmitted(true)
    setFormError("")

    const firstInvalid = FIELDS.find((k) => clientErrors[k])
    if (firstInvalid) {
      document.getElementById(`reg-${firstInvalid}`)?.focus()
      return
    }
    if (!form.agree) {
      document.getElementById("reg-agree")?.focus()
      return
    }

    setSubmitting(true)
    const res = await register(form)
    setSubmitting(false)

    if (!res.ok) {
      if (res.fieldErrors) setServerErrors(res.fieldErrors)
      setFormError(res.error || "Pendaftaran belum berhasil. Periksa kembali data kamu.")
      return
    }
    navigate(redirectTo, { replace: true, state: redirectState })
  }

  return (
    <main id="main" className="auth-page">
      <div className="auth-glow" aria-hidden="true" />
      <div className="auth-shell">
        <Link className="co__back" to="/masuk" state={{ from: location.state?.from, scrollTo }}>
          ← Kembali ke halaman masuk
        </Link>

        <section className="auth-card" aria-labelledby="register-title">
          <p className="eyebrow">PENDAFTARAN</p>
          <h1 id="register-title" className="auth-card__title">
            DAFTAR AKUN BARU.
          </h1>
          <p className="auth-card__lead">
            Buat akun SOLEVERSE agar data pengirimanmu tersimpan rapi dan siap dipakai saat checkout.
          </p>

          {formError && (
            <p className="auth-alert auth-alert--error" role="alert">
              {formError}
            </p>
          )}

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            <AccountFormField
              id="reg-name"
              name="name"
              label="Nama Lengkap"
              type="text"
              autoComplete="name"
              placeholder="Contoh: Raka Pratama"
              maxLength={AUTH_LIMITS.name}
              value={form.name}
              onChange={onChange("name")}
              onBlur={onBlur("name")}
              error={showError("name")}
              valid={isValid("name")}
            />

            <AccountFormField
              id="reg-email"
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
              id="reg-phone"
              name="phone"
              label="Nomor WhatsApp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              optional
              placeholder="081234567890"
              hint="Membantu pengisian otomatis saat checkout."
              maxLength={AUTH_LIMITS.phone}
              value={form.phone}
              onChange={onChange("phone")}
              onBlur={onBlur("phone")}
              error={showError("phone")}
              valid={isValid("phone", false)}
            />

            <AccountFormField
              id="reg-password"
              name="password"
              label="Kata Sandi"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 6 karakter"
              hint="Gunakan minimal 6 karakter."
              maxLength={AUTH_LIMITS.password}
              value={form.password}
              onChange={onChange("password")}
              onBlur={onBlur("password")}
              error={showError("password")}
              valid={isValid("password")}
            />

            <AccountFormField
              id="reg-confirmPassword"
              name="confirmPassword"
              label="Konfirmasi Kata Sandi"
              type="password"
              autoComplete="new-password"
              placeholder="Ketik ulang kata sandi"
              maxLength={AUTH_LIMITS.password}
              value={form.confirmPassword}
              onChange={onChange("confirmPassword")}
              onBlur={onBlur("confirmPassword")}
              error={showError("confirmPassword")}
              valid={isValid("confirmPassword")}
            />

            <div className={`agree${agreeError ? " has-error" : ""}`}>
              <label className="acheck acheck--agree">
                <input
                  id="reg-agree"
                  type="checkbox"
                  checked={form.agree}
                  onChange={onChange("agree")}
                  aria-invalid={Boolean(agreeError)}
                  aria-describedby={agreeError ? "reg-agree-error" : undefined}
                />
                <span>
                  Saya menyetujui{" "}
                  <Link to="/syarat-ketentuan" target="_blank" rel="noopener noreferrer">
                    Syarat &amp; Ketentuan
                  </Link>{" "}
                  dan{" "}
                  <Link to="/kebijakan-privasi" target="_blank" rel="noopener noreferrer">
                    Kebijakan Privasi
                  </Link>
                  . <span aria-hidden="true">*</span>
                </span>
              </label>
              {agreeError && (
                <p id="reg-agree-error" className="cfield__error" role="alert">
                  {agreeError}
                </p>
              )}
            </div>

            <label className="acheck">
              <input
                type="checkbox"
                checked={form.rememberMe}
                onChange={onChange("rememberMe")}
              />
              <span>Ingat Saya di perangkat ini</span>
            </label>

            <button type="submit" className="btn btn--primary auth-submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? (
                <>
                  <span className="spinner" aria-hidden="true" /> MENDAFTARKAN AKUN...
                </>
              ) : (
                "DAFTAR AKUN"
              )}
            </button>
          </form>

          <p className="auth-switch">
            Sudah punya akun?{" "}
            <Link className="auth-link" to="/masuk" state={{ from: location.state?.from, scrollTo }}>
              Masuk di sini
            </Link>
          </p>

          <p className="auth-note" role="note">
            Mode simulasi lokal: data akun hanya tersimpan di penyimpanan browser (localStorage) perangkat ini, belum terhubung ke server atau database online.
          </p>
        </section>
      </div>
    </main>
  )
}
