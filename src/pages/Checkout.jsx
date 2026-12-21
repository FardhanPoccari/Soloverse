import { useEffect, useMemo, useRef, useState } from "react"
import { Link, useNavigate } from "react-router"
import CheckoutProgress from "../components/CheckoutProgress.jsx"
import CheckoutForm from "../components/CheckoutForm.jsx"
import CheckoutSummary from "../components/CheckoutSummary.jsx"
import CheckoutReview from "../components/CheckoutReview.jsx"
import { useAuth } from "../hooks/useAuth.js"
import { useCart } from "../hooks/useCart.js"
import { useOrders } from "../hooks/useOrders.js"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"
import { useDrawer } from "../hooks/useStore.js"
import { CHECKOUT_KEY, readJSON, writeJSON } from "../utils/storage.js"
import { CUSTOMER_FIELDS, buildDraftOrder, cleanCustomer, newOrderCode, validateCustomer } from "../utils/orders.js"
import { EditIcon } from "../components/Icons.jsx"
import { storeConfig } from "../data/storeConfig.js"

const EMPTY = Object.fromEntries(CUSTOMER_FIELDS.map((k) => [k, ""]))
const PROCESS_MS = 700 // jeda singkat agar status "memproses" terlihat dan klik ganda tertahan

// Halaman /checkout: INFORMATION -> REVIEW. Isian tidak hilang saat pindah langkah (state di sini + localStorage).
// Pesanan baru dibuat HANYA saat tombol KONFIRMASI PESANAN ditekan, lalu pindah ke /order-success/:id.
export default function Checkout() {
  useDocumentTitle("Checkout Pesanan — SOLEVERSE", "Isi data pengiriman dan tinjau pesanan sneakers kamu di SOLEVERSE sebelum dikirim ke admin lewat WhatsApp.", { noindex: true })
  const { user, isAuthenticated } = useAuth()
  const cart = useCart()
  const orders = useOrders()
  const navigate = useNavigate()
  const { openDrawer } = useDrawer()
  const [step, setStep] = useState("info") // "info" | "review"
  const [form, setForm] = useState(() => {
    const saved = readJSON(CHECKOUT_KEY, null)
    const base = saved && typeof saved === "object"
      ? cleanCustomer(saved)
      : orders.list[0]?.customer
        ? { ...orders.list[0].customer, note: "" }
        : {}
    const fromUser = user
      ? {
          name: user.name,
          phone: user.phone,
          email: user.email,
          address: user.address,
          province: user.province,
          city: user.city,
          district: user.district,
          postal: user.postal,
        }
      : {}
    return {
      ...EMPTY,
      ...Object.fromEntries(Object.entries(fromUser).filter(([, v]) => Boolean(v))),
      ...Object.fromEntries(Object.entries(base).filter(([, v]) => Boolean(v))),
    }
  })
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const lock = useRef(false) // kunci anti klik ganda (state saja bisa terlambat satu render)
  const placed = useRef(false)
  const code = useRef(newOrderCode())

  const errors = useMemo(() => validateCustomer(form), [form])
  const empty = cart.items.length === 0

  useEffect(() => {
    writeJSON(CHECKOUT_KEY, form)
  }, [form])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [step])

  const onChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const onBlur = (k) => setTouched((t) => (t[k] ? t : { ...t, [k]: true }))

  const goReview = (e) => {
    e.preventDefault()
    setTouched(Object.fromEntries(CUSTOMER_FIELDS.map((k) => [k, true])))
    const first = CUSTOMER_FIELDS.find((k) => errors[k])
    if (first) {
      document.getElementById(`ck-${first}`)?.focus()
      return
    }
    setStep("review")
  }

  const confirm = () => {
    if (lock.current || placed.current || empty) return
    // Validasi ulang sebelum konfirmasi (misalnya isi keranjang atau isian berubah).
    if (Object.keys(validateCustomer(form)).length) {
      setStep("info")
      setTouched(Object.fromEntries(CUSTOMER_FIELDS.map((k) => [k, true])))
      return
    }
    lock.current = true
    setSubmitting(true)
    setTimeout(() => {
      const draft = buildDraftOrder(cart.items, form, code.current)
      const order = orders.placeOrder(draft, "menunggu_kirim")
      placed.current = true
      cart.clear()
      writeJSON(CHECKOUT_KEY, { ...cleanCustomer(form), note: "" })
      navigate(`/order-success/${order.id}`, { replace: true })
    }, PROCESS_MS)
  }

  if (empty && !placed.current) {
    return (
      <main id="main" className="co">
        <CheckoutProgress current={2} />
        <div className="co__empty">
          <p className="eyebrow">CHECKOUT</p>
          <h1 className="co__title">KERANJANG MASIH KOSONG.</h1>
          <p>Checkout belum bisa dilanjutkan karena belum ada produk di keranjang. Pilih sneakers dan ukurannya dulu.</p>
          <Link className="btn btn--primary" to="/" state={{ scrollTo: "collection" }}>
            LIHAT KOLEKSI
          </Link>
        </div>
      </main>
    )
  }
  if (placed.current) return <main id="main" className="co" aria-busy="true" />

  const draft = step === "review" ? buildDraftOrder(cart.items, form, code.current) : null

  const actions = (cls) =>
    step === "info" ? (
      <div className={`co__actions ${cls}`}>
        <button type="submit" form="checkout-form" className="btn btn--primary">
          LANJUT KE TINJAUAN PESANAN
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => openDrawer("cart")}>
          UBAH KERANJANG
        </button>
      </div>
    ) : (
      <div className={`co__actions ${cls}`}>
        <button type="button" className="btn btn--primary" onClick={confirm} disabled={submitting} aria-busy={submitting}>
          {submitting ? (
            <>
              <span className="spinner" aria-hidden="true" /> MEMPROSES PESANAN...
            </>
          ) : (
            "KONFIRMASI PESANAN"
          )}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setStep("info")} disabled={submitting}>
          <EditIcon />
          UBAH INFORMASI
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => openDrawer("cart")} disabled={submitting}>
          UBAH KERANJANG
        </button>
      </div>
    )

  return (
    <main id="main" className="co">
      <div className="co__top">
        <Link className="co__back" to="/" state={{ scrollTo: "collection" }}>
          ← Kembali ke koleksi
        </Link>
        <CheckoutProgress current={step === "info" ? 2 : 3} />
      </div>
      <div className="co__grid">
        <div className="co__main" key={step}>
          <p className="eyebrow">{step === "info" ? "DATA DIRI" : "TINJAU"}</p>
          <h1 className="co__title">{step === "info" ? "DATA PENGIRIMAN." : "PERIKSA PESANANMU."}</h1>
          {step === "info" && (
            <div className="co__account-bar">
              {isAuthenticated ? (
                <>
                  <span>
                    Masuk sebagai <strong>{user.name}</strong> ({user.email})
                  </span>
                  <Link className="auth-link" to="/akun#ubah-profil">
                    Ubah Profil
                  </Link>
                </>
              ) : (
                <>
                  <span>Punya akun SOLEVERSE? Masuk untuk mengisi data pengiriman lebih cepat.</span>
                  <Link className="auth-link" to="/masuk" state={{ from: "/checkout" }}>
                    Masuk
                  </Link>
                </>
              )}
            </div>
          )}
          {step === "info" ? (
            <CheckoutForm form={form} errors={errors} touched={touched} onChange={onChange} onBlur={onBlur} onSubmit={goReview}>
              {actions("co__actions--mobile")}
            </CheckoutForm>
          ) : (
            <div className="creview">
              <CheckoutReview draft={draft} />
              <p className="creview__code">
                Kode pesanan akan menjadi <strong>{code.current}</strong>
              </p>
              {actions("co__actions--mobile")}
            </div>
          )}
        </div>
        <CheckoutSummary items={cart.items} count={cart.count} subtotal={cart.subtotal}>
          {actions("co__actions--desktop")}
          <p className="csum__secure">Tanpa pembayaran online. {storeConfig.storeName} mengonfirmasi stok, harga, dan ongkos kirim lewat WhatsApp.</p>
        </CheckoutSummary>
      </div>
    </main>
  )
}
