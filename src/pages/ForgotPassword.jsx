import { useEffect, useMemo, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import AccountFormField from "../components/AccountFormField.jsx"
import { useAuth } from "../hooks/useAuth.js"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"
import { AUTH_LIMITS, validateForgotEmail, validateResetPassword } from "../utils/auth.js"

export default function ForgotPassword() {
  useDocumentTitle(
    "Lupa Kata Sandi — SOLEVERSE",
    "Atur ulang kata sandi akun lokal SOLEVERSE kamu.",
    { noindex: true },
  )
  const { isAuthenticated, checkResetEmail, resetPasswordLocal } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [step, setStep] = useState("email") // "email" | "reset" | "done"
  const [email, setEmail] = useState("")
  const [accountName, setAccountName] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [touched, setTouched] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const emailErrors = useMemo(() => validateForgotEmail({ email }), [email])
  const resetErrors = useMemo(() => validateResetPassword({ password, confirmPassword }), [password, confirmPassword])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [step])

  const submitEmail = async (e) => {
    e.preventDefault()
    if (submitting) return
    setTouched((prev) => ({ ...prev, email: true }))
    setFormError("")
    if (emailErrors.email) {
      document.getElementById("fp-email")?.focus()
      return
    }
    setSubmitting(true)
    const res = await checkResetEmail(email)
    setSubmitting(false)
    if (!res.ok) {
      if (res.fieldErrors) setServerErrors(res.fieldErrors)
      setFormError(res.error || "Alamat email tidak ditemukan.")
      return
    }
    setEmail(res.email)
    setAccountName(res.name)
    setServerErrors({})
    setStep("reset")
  }

  const submitReset = async (e) => {
    e.preventDefault()
    if (submitting) return
    setTouched((prev) => ({ ...prev, password: true, confirmPassword: true }))
    setFormError("")
    const first = ["password", "confirmPassword"].find((k) => resetErrors[k])
    if (first) {
      document.getElementById(`fp-${first}`)?.focus()
      return
    }
    setSubmitting(true)
    const res = await resetPasswordLocal({ email, password, confirmPassword })
    setSubmitting(false)
    if (!res.ok) {
      if (res.fieldErrors) setServerErrors(res.fieldErrors)
      setFormError(res.error || "Gagal mengatur ulang kata sandi.")
      return
    }
    setStep("done")
  }

  return (
    <main id="main" className="auth-page">
      <div className="auth-glow" aria-hidden="true" />
      <div className="auth-shell">
        <Link className="co__back" to={isAuthenticated ? "/akun" : "/masuk"} state={isAuthenticated ? undefined : location.state}>
          {isAuthenticated ? "← Kembali ke Akun Saya" : "← Kembali ke halaman masuk"}
        </Link>

        <section className="auth-card" aria-labelledby="forgot-title">
          <p className="eyebrow">PEMULIHAN AKUN</p>
          <h1 id="forgot-title" className="auth-card__title">
            LUPA KATA SANDI?
          </h1>

          {step === "email" && (
            <>
              <p className="auth-card__lead">
                Masukkan alamat email yang terdaftar di browser ini untuk mengatur ulang kata sandi akun kamu.
              </p>

              {formError && (
                <p className="auth-alert auth-alert--error" role="alert">
                  {formError}
                </p>
              )}

              <form className="auth-form" onSubmit={submitEmail} noValidate>
                <AccountFormField
                  id="fp-email"
                  name="email"
                  label="Alamat Email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@email.com"
                  maxLength={AUTH_LIMITS.email}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setServerErrors({})
                    setFormError("")
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                  error={touched.email ? serverErrors.email || emailErrors.email : ""}
                  valid={Boolean(touched.email && !emailErrors.email && !serverErrors.email && email)}
                />

                <button type="submit" className="btn btn--primary auth-submit" disabled={submitting} aria-busy={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner" aria-hidden="true" /> MEMERIKSA EMAIL...
                    </>
                  ) : (
                    "LANJUTKAN"
                  )}
                </button>
              </form>
            </>
          )}

          {step === "reset" && (
            <>
              <p className="auth-card__lead">
                Akun ditemukan untuk <strong>{accountName}</strong> ({email}). Buat kata sandi baru di bawah ini.
              </p>

              {formError && (
                <p className="auth-alert auth-alert--error" role="alert">
                  {formError}
                </p>
              )}

              <form className="auth-form" onSubmit={submitReset} noValidate>
                <AccountFormField
                  id="fp-password"
                  name="password"
                  label="Kata Sandi Baru"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Minimal 6 karakter"
                  maxLength={AUTH_LIMITS.password}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setServerErrors((prev) => ({ ...prev, password: undefined }))
                    setFormError("")
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  error={touched.password ? serverErrors.password || resetErrors.password : ""}
                  valid={Boolean(touched.password && !resetErrors.password && password)}
                />

                <AccountFormField
                  id="fp-confirmPassword"
                  name="confirmPassword"
                  label="Konfirmasi Kata Sandi"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Ulangi kata sandi baru"
                  maxLength={AUTH_LIMITS.password}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    setServerErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                    setFormError("")
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
                  error={touched.confirmPassword ? serverErrors.confirmPassword || resetErrors.confirmPassword : ""}
                  valid={Boolean(touched.confirmPassword && !resetErrors.confirmPassword && confirmPassword)}
                />

                <div className="auth-actions">
                  <button type="submit" className="btn btn--primary auth-submit" disabled={submitting} aria-busy={submitting}>
                    {submitting ? (
                      <>
                        <span className="spinner" aria-hidden="true" /> MENYIMPAN...
                      </>
                    ) : (
                      "SIMPAN KATA SANDI BARU"
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    disabled={submitting}
                    onClick={() => {
                      setStep("email")
                      setPassword("")
                      setConfirmPassword("")
                      setFormError("")
                    }}
                  >
                    GANTI EMAIL
                  </button>
                </div>
              </form>
            </>
          )}

          {step === "done" && (
            <div className="auth-done" role="status">
              <p className="auth-alert auth-alert--ok">
                Kata sandi baru untuk <strong>{email}</strong> berhasil disimpan secara lokal.
              </p>
              <button
                type="button"
                className="btn btn--primary auth-submit"
                onClick={() =>
                  navigate("/masuk", {
                    replace: true,
                    state: {
                      ...(location.state ?? {}),
                      notice: "Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi barumu.",
                    },
                  })
                }
              >
                MASUK SEKARANG
              </button>
            </div>
          )}

          <p className="auth-note" role="note">
            Catatan jujur: belum ada layanan pengiriman email pemulihan karena backend belum tersedia. Pengaturan ulang dilakukan secara lokal untuk akun yang tersimpan di browser ini.
          </p>
        </section>
      </div>
    </main>
  )
}
