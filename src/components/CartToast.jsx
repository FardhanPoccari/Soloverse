import { useEffect, useState } from "react"
import ProductThumb from "./ProductThumb.jsx"
import { CheckIcon, CloseIcon } from "./Icons.jsx"
import { useCart } from "../hooks/useCart.js"
import { useDrawer } from "../hooks/useStore.js"
import { getProductById } from "../data/products.js"

const DURATION = 4500 // ms sebelum pop-up hilang sendiri

// Pop-up melayang "ditambahkan ke keranjang". Posisinya tetap di layar (fixed), jadi selalu terlihat
// tanpa perlu scroll. Hilang sendiri setelah beberapa detik; berhenti sementara saat disorot/difokus.
export default function CartToast() {
  const { toast, dismissToast, openDrawer } = useDrawer()
  const cart = useCart()
  const [paused, setPaused] = useState(false)

  // Setiap penambahan baru (toast.at berubah) memulai hitung mundur dari awal.
  useEffect(() => {
    if (!toast || paused) return
    const t = setTimeout(dismissToast, DURATION)
    return () => clearTimeout(t)
  }, [toast, paused, dismissToast])

  // Esc menutup pop-up.
  useEffect(() => {
    if (!toast) return
    const onKey = (e) => e.key === "Escape" && dismissToast()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [toast, dismissToast])

  if (!toast) return null
  const product = getProductById(toast.productId)

  return (
    <div className="ctoast-wrap" role="status" aria-live="polite">
      <div
        key={toast.at}
        className="ctoast"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <span className="ctoast__check" aria-hidden="true">
          <CheckIcon />
        </span>
        {product && (
          <span className="ctoast__thumb">
            <ProductThumb product={product} />
          </span>
        )}
        <div className="ctoast__body">
          <p className="ctoast__title">Berhasil ditambahkan ke keranjang</p>
          <p className="ctoast__text">
            {toast.qty} × {toast.name} (EU {toast.size})
          </p>
          <p className="ctoast__meta">Total di keranjang: {cart.count} barang</p>
          <div className="ctoast__actions">
            <button type="button" className="btn btn--primary ctoast__btn" onClick={() => openDrawer("cart")}>
              LIHAT KERANJANG
            </button>
            <button type="button" className="ctoast__link" onClick={dismissToast}>
              Lanjut belanja
            </button>
          </div>
        </div>
        <button type="button" className="ctoast__close" onClick={dismissToast} aria-label="Tutup notifikasi">
          <CloseIcon />
        </button>
        <span className="ctoast__bar" style={{ animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" }} aria-hidden="true" />
      </div>
    </div>
  )
}
