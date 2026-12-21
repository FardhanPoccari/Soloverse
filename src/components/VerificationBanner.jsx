import { useState } from "react"
import { useAuth } from "../hooks/useAuth.js"
import { AlertCircleIcon, ShieldCheckIcon } from "./Icons.jsx"
import { storeConfig } from "../data/storeConfig.js"

// Banner verifikasi akun pengguna: menampilkan status verifikasi email dan tombol simulasi lokal.
export default function VerificationBanner({ compact = false }) {
  const { user, verifyEmail } = useAuth()
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState("")

  if (!user || !storeConfig.emailVerificationEnabled) return null

  const handleVerify = async () => {
    if (loading) return
    setLoading(true)
    setFeedback("")
    const res = await verifyEmail()
    setLoading(false)
    if (res.ok) setFeedback(res.message)
    else setFeedback(res.error || "Gagal memverifikasi email.")
  }

  if (user.verified) {
    return (
      <div className={`vbanner vbanner--ok${compact ? " vbanner--compact" : ""}`} role="status">
        <span className="vbanner__icon" aria-hidden="true">
          <ShieldCheckIcon />
        </span>
        <div className="vbanner__body">
          <p className="vbanner__title">Email Terverifikasi</p>
          <p className="vbanner__text">
            Alamat email <strong>{user.email}</strong> telah ditandai terverifikasi secara lokal di browser ini.
          </p>
          {feedback && <p className="vbanner__feedback">{feedback}</p>}
        </div>
      </div>
    )
  }

  return (
    <div className={`vbanner vbanner--warn${compact ? " vbanner--compact" : ""}`} role="region" aria-label="Status verifikasi email">
      <span className="vbanner__icon" aria-hidden="true">
        <AlertCircleIcon />
      </span>
      <div className="vbanner__body">
        <p className="vbanner__title">Email Belum Terverifikasi</p>
        <p className="vbanner__text">
          Lakukan verifikasi alamat email <strong>{user.email}</strong> untuk melengkapi status akunmu. Catatan: situs belum memakai server email, sehingga tombol ini menjalankan simulasi verifikasi di browser.
        </p>
        {feedback && (
          <p className="vbanner__feedback" role="status">
            {feedback}
          </p>
        )}
      </div>
      <div className="vbanner__actions">
        <button type="button" className="btn btn--primary btn--small" onClick={handleVerify} disabled={loading} aria-busy={loading}>
          {loading ? (
            <>
              <span className="spinner" aria-hidden="true" /> MEMPROSES...
            </>
          ) : (
            "VERIFIKASI EMAIL"
          )}
        </button>
      </div>
    </div>
  )
}
