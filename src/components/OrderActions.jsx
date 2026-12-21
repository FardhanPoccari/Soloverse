import { useState } from "react"
import { storeConfig } from "../data/storeConfig.js"
import { buildOrderMessage, whatsappUrl } from "../utils/orders.js"
import { useOrders } from "../hooks/useOrders.js"

// Aksi untuk satu pesanan: buka WhatsApp toko dengan pesan terisi, atau salin pesan.
// Pesan TIDAK pernah terkirim otomatis: WhatsApp hanya terbuka, pengunjung sendiri yang menekan kirim.
// onSend: dipanggil saat tombol WhatsApp ditekan (default: mencatat pesanan sudah dibuka di WhatsApp).
export default function OrderActions({ order, onSend, label = "KIRIM VIA WHATSAPP" }) {
  const { markSent } = useOrders()
  const [copied, setCopied] = useState(null) // null | "ok" | "fail"
  const text = buildOrderMessage(order, storeConfig.storeName)
  const target = storeConfig.sendTarget === "customer" ? order.customer.phone : storeConfig.whatsappNumber
  const link = whatsappUrl(target, text)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied("ok")
    } catch {
      // Cadangan untuk browser yang menolak Clipboard API.
      try {
        const area = document.createElement("textarea")
        area.value = text
        area.setAttribute("readonly", "")
        area.style.position = "fixed"
        area.style.opacity = "0"
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand("copy")
        document.body.removeChild(area)
        setCopied(ok ? "ok" : "fail")
      } catch {
        setCopied("fail")
      }
    }
    setTimeout(() => setCopied(null), 3000)
  }

  return (
    <div className="order-actions">
      {link ? (
        <a className="btn btn--primary" href={link} target="_blank" rel="noopener noreferrer" onClick={() => (onSend ? onSend() : markSent(order.id))}>
          {label}
        </a>
      ) : storeConfig.sendTarget === "customer" ? (
        <p className="panel__note" role="note">
          Nomor WhatsApp di data pemesan tidak valid, jadi WhatsApp tidak bisa dibuka. Salin pesan, atau ubah nomornya.
        </p>
      ) : (
        <p className="panel__note" role="note">
          Nomor WhatsApp toko belum diatur di situs ini, jadi pesanan belum bisa dikirim otomatis. Salin pesan lalu kirim
          sendiri ke penjual.
        </p>
      )}
      {link && storeConfig.sendTarget === "customer" && (
        <p className="panel__note">WhatsApp akan terbuka ke nomor yang kamu isi: {order.customer.phone}.</p>
      )}
      <button type="button" className={link ? "btn btn--ghost" : "btn btn--primary"} onClick={copy}>
        SALIN PESAN
      </button>
      <p className="order-actions__status" role="status" aria-live="polite">
        {copied === "ok" && "Pesan disalin. Tempel di chat WhatsApp."}
        {copied === "fail" && "Gagal menyalin. Pilih dan salin teks pesan secara manual."}
      </p>
    </div>
  )
}
