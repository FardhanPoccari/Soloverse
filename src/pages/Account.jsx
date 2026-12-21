import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router"
import AccountFormField from "../components/AccountFormField.jsx"
import VerificationBanner from "../components/VerificationBanner.jsx"
import { BagIcon, HeartIcon, LogOutIcon, ReceiptIcon } from "../components/Icons.jsx"
import { PROVINCES } from "../data/provinces.js"
import { useAuth } from "../hooks/useAuth.js"
import { useCart } from "../hooks/useCart.js"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"
import { useOrders } from "../hooks/useOrders.js"
import { useDrawer } from "../hooks/useStore.js"
import { useWishlist } from "../hooks/useWishlist.js"
import { AUTH_LIMITS, validateProfile } from "../utils/auth.js"
import { storeConfig } from "../data/storeConfig.js"

const PROFILE_FIELDS = ["name", "email", "phone", "address", "province", "city", "district", "postal"]

function toProfileForm(user) {
  return {
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
    province: user?.province ?? "",
    city: user?.city ?? "",
    district: user?.district ?? "",
    postal: user?.postal ?? "",
  }
}

export default function Account() {
  useDocumentTitle(
    "Akun Saya — SOLEVERSE",
    "Kelola profil, status verifikasi email, favorit, keranjang, dan riwayat pesananmu di SOLEVERSE.",
    { noindex: true },
  )
  const { user, isAuthenticated, updateProfile, logout } = useAuth()
  const cart = useCart()
  const wishlist = useWishlist()
  const orders = useOrders()
  const { openDrawer } = useDrawer()
  const navigate = useNavigate()

  const [form, setForm] = useState(() => toProfileForm(user))
  const [touched, setTouched] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [statusMsg, setStatusMsg] = useState(null) // { type: "ok" | "error", text }
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm(toProfileForm(user))
    setTouched({})
    setServerErrors({})
  }, [user])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [])

  const clientErrors = useMemo(() => validateProfile(form), [form])
  const mergedErrors = useMemo(() => ({ ...clientErrors, ...serverErrors }), [clientErrors, serverErrors])

  if (!isAuthenticated) {
    return (
      <main id="main" className="auth-page">
        <div className="auth-shell">
          <Link className="co__back" to="/" state={{ scrollTo: "collection" }}>
            ← Kembali ke koleksi
          </Link>
          <section className="auth-card" aria-labelledby="account-guest-title">
            <p className="eyebrow">AKUN SAYA</p>
            <h1 id="account-guest-title" className="auth-card__title">
              MASUK UNTUK MELIHAT AKUN.
            </h1>
            <p className="auth-card__lead">
              Masuk atau daftar akun SOLEVERSE untuk menyimpan alamat pengiriman dan memantau ringkasan belanja kamu.
            </p>
            <div className="auth-gate-actions">
              <Link className="btn btn--primary" to="/masuk" state={{ from: "/akun" }}>
                MASUK
              </Link>
              <Link className="btn btn--ghost" to="/daftar">
                DAFTAR AKUN
              </Link>
            </div>
            <p className="auth-note" role="note">
              Mode simulasi lokal: data akun disimpan di browser perangkat ini (localStorage) karena belum terhubung ke server.
            </p>
          </section>
        </div>
      </main>
    )
  }

  const showError = (k) => (touched[k] ? mergedErrors[k] : "")
  const isValid = (k, required = false) => Boolean(touched[k] && !mergedErrors[k] && (required || form[k]))

  const onChange = (k) => (e) => {
    const val = e.target.value
    setForm((prev) => ({ ...prev, [k]: val }))
    setServerErrors((prev) => ({ ...prev, [k]: undefined }))
    setStatusMsg(null)
  }
  const onBlur = (k) => () => setTouched((prev) => (prev[k] ? prev : { ...prev, [k]: true }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    setTouched(Object.fromEntries(PROFILE_FIELDS.map((k) => [k, true])))
    setStatusMsg(null)

    const firstInvalid = PROFILE_FIELDS.find((k) => clientErrors[k])
    if (firstInvalid) {
      document.getElementById(`acc-${firstInvalid}`)?.focus()
      return
    }

    setSaving(true)
    const res = await updateProfile(form)
    setSaving(false)
    if (!res.ok) {
      if (res.fieldErrors) setServerErrors(res.fieldErrors)
      setStatusMsg({ type: "error", text: res.error || "Gagal menyimpan perubahan profil." })
      return
    }
    setStatusMsg({ type: "ok", text: res.message || "Profil berhasil diperbarui." })
  }

  const handleLogout = () => {
    logout()
    navigate("/masuk", {
      replace: true,
      state: { notice: "Kamu telah keluar dari akun." },
    })
  }

  return (
    <main id="main" className="acc">
      <div className="acc__top">
        <Link className="co__back" to="/" state={{ scrollTo: "collection" }}>
          ← Kembali ke koleksi
        </Link>
        <button type="button" className="btn btn--ghost btn--small" onClick={handleLogout}>
          <LogOutIcon /> KELUAR
        </button>
      </div>

      <header className="acc__head">
        <p className="eyebrow">AKUN SAYA</p>
        <h1 className="acc__title">HALO, {user.name.toUpperCase()}.</h1>
        <p className="acc__sub">
          Kelola profil pengiriman{storeConfig.emailVerificationEnabled ? ", status verifikasi email," : ""} dan pintasan aktivitas belanja kamu di SOLEVERSE.
        </p>
      </header>

      <VerificationBanner />

      <section className="acc__stats" aria-label="Ringkasan aktivitas akun">
        <button type="button" className="stat-card" onClick={() => openDrawer("wishlist")}>
          <span className="stat-card__icon" aria-hidden="true">
            <HeartIcon />
          </span>
          <span className="stat-card__label">Favorit</span>
          <strong className="stat-card__value">{wishlist.count} produk</strong>
          <span className="stat-card__cta">Buka daftar favorit →</span>
        </button>

        <button type="button" className="stat-card" onClick={() => openDrawer("cart")}>
          <span className="stat-card__icon" aria-hidden="true">
            <BagIcon />
          </span>
          <span className="stat-card__label">Keranjang</span>
          <strong className="stat-card__value">{cart.count} barang</strong>
          <span className="stat-card__cta">Lihat keranjang →</span>
        </button>

        <button type="button" className="stat-card" onClick={() => openDrawer("orders")}>
          <span className="stat-card__icon" aria-hidden="true">
            <ReceiptIcon />
          </span>
          <span className="stat-card__label">Riwayat Pesanan</span>
          <strong className="stat-card__value">{orders.count} pesanan</strong>
          <span className="stat-card__cta">Lihat pesanan →</span>
        </button>
      </section>

      <div className="acc__grid">
        <section id="ubah-profil" className="acc__panel" aria-labelledby="profile-heading">
          <h2 id="profile-heading" className="acc__panel-title">
            Ubah Profil & Alamat Pengiriman
          </h2>
          <p className="acc__panel-lead">
            Data yang kamu simpan di sini otomatis mengisi formulir saat melakukan checkout.
          </p>

          {statusMsg && (
            <p className={`auth-alert auth-alert--${statusMsg.type}`} role={statusMsg.type === "error" ? "alert" : "status"}>
              {statusMsg.text}
            </p>
          )}

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            <AccountFormField
              id="acc-name"
              name="name"
              label="Nama Lengkap"
              type="text"
              autoComplete="name"
              placeholder="Nama lengkap penerima"
              maxLength={AUTH_LIMITS.name}
              value={form.name}
              onChange={onChange("name")}
              onBlur={onBlur("name")}
              error={showError("name")}
              valid={isValid("name", true)}
            />

            <div className="cform__pair">
              <AccountFormField
                id="acc-email"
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
                valid={isValid("email", true)}
              />

              <AccountFormField
                id="acc-phone"
                name="phone"
                label="Nomor WhatsApp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                optional
                placeholder="081234567890"
                maxLength={AUTH_LIMITS.phone}
                value={form.phone}
                onChange={onChange("phone")}
                onBlur={onBlur("phone")}
                error={showError("phone")}
                valid={isValid("phone")}
              />
            </div>

            <AccountFormField
              id="acc-address"
              name="address"
              label="Alamat Lengkap"
              optional
              error={showError("address")}
              valid={isValid("address")}
            >
              <textarea
                id="acc-address"
                name="address"
                rows={3}
                autoComplete="street-address"
                placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                maxLength={AUTH_LIMITS.address}
                value={form.address}
                onChange={onChange("address")}
                onBlur={onBlur("address")}
                aria-invalid={Boolean(showError("address"))}
                aria-describedby={showError("address") ? "acc-address-error" : undefined}
              />
            </AccountFormField>

            <div className="cform__pair">
              <AccountFormField
                id="acc-province"
                name="province"
                label="Provinsi"
                optional
                error={showError("province")}
                valid={isValid("province")}
              >
                <select
                  id="acc-province"
                  name="province"
                  autoComplete="address-level1"
                  value={form.province}
                  onChange={onChange("province")}
                  onBlur={onBlur("province")}
                >
                  <option value="">Pilih provinsi</option>
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </AccountFormField>

              <AccountFormField
                id="acc-city"
                name="city"
                label="Kota / Kabupaten"
                type="text"
                autoComplete="address-level2"
                optional
                placeholder="Contoh: Jakarta Selatan"
                maxLength={AUTH_LIMITS.city}
                value={form.city}
                onChange={onChange("city")}
                onBlur={onBlur("city")}
                error={showError("city")}
                valid={isValid("city")}
              />
            </div>

            <div className="cform__pair">
              <AccountFormField
                id="acc-district"
                name="district"
                label="Kecamatan"
                type="text"
                optional
                placeholder="Contoh: Kebayoran Baru"
                maxLength={AUTH_LIMITS.district}
                value={form.district}
                onChange={onChange("district")}
                onBlur={onBlur("district")}
                error={showError("district")}
                valid={isValid("district")}
              />

              <AccountFormField
                id="acc-postal"
                name="postal"
                label="Kode Pos"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                optional
                placeholder="12345"
                maxLength={AUTH_LIMITS.postal}
                value={form.postal}
                onChange={onChange("postal")}
                onBlur={onBlur("postal")}
                error={showError("postal")}
                valid={isValid("postal")}
              />
            </div>

            <div className="acc__form-actions">
              <button type="submit" className="btn btn--primary" disabled={saving} aria-busy={saving}>
                {saving ? (
                  <>
                    <span className="spinner" aria-hidden="true" /> MENYIMPAN PROFIL...
                  </>
                ) : (
                  "SIMPAN PERUBAHAN"
                )}
              </button>
              <Link className="btn btn--ghost" to="/lupa-kata-sandi">
                UBAH KATA SANDI
              </Link>
            </div>
          </form>
        </section>

        <aside className="acc__side">
          <section className="acc__panel" aria-labelledby="acc-info-heading">
            <h2 id="acc-info-heading" className="acc__panel-title">
              Informasi Akun Lokal
            </h2>
            <dl className="acc__dl">
              <div>
                <dt>Status Autentikasi</dt>
                <dd>Simulasi Lokal (Browser)</dd>
              </div>
              {storeConfig.emailVerificationEnabled && (
                <div>
                  <dt>Status Email</dt>
                  <dd>{user.verified ? "Terverifikasi (lokal)" : "Belum terverifikasi"}</dd>
                </div>
              )}
              <div>
                <dt>Terdaftar Sejak</dt>
                <dd>
                  {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(user.createdAt))}
                </dd>
              </div>
            </dl>
            <p className="auth-note" role="note">
              Seluruh data akun, favorit, keranjang, dan riwayat pesanan hanya tersimpan di browser perangkat ini (`localStorage`). Sistem autentikasi backend dan pengiriman email belum tersedia.
            </p>
          </section>
        </aside>
      </div>
    </main>
  )
}
