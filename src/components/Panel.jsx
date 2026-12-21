import { useEffect, useRef } from "react"
import { CloseIcon } from "./Icons.jsx"

// Panel dialog yang dipakai ulang oleh Search, Wishlist, dan Cart.
// Memakai elemen <dialog> bawaan browser: tombol Esc, fokus keyboard,
// dan latar belakang yang terkunci sudah ditangani otomatis.
// side = "right" (panel samping) atau "top" (overlay pencarian).
export default function Panel({ open, onClose, title, side = "right", children }) {
  const ref = useRef(null)
  const openRef = useRef(open)
  openRef.current = open

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`panel panel--${side}`}
      aria-label={title}
      // Event "close" dari <dialog> datang terlambat. Jika panel sudah ditutup lewat props (misalnya
      // "Pesan Lagi" menutup riwayat lalu membuka keranjang), jangan menutup panel yang baru dibuka.
      onClose={() => openRef.current && onClose()}
      onClick={(e) => {
        // Klik di area gelap (di luar isi panel) menutup panel.
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="panel__inner">
        <header className="panel__head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup">
            <CloseIcon />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
