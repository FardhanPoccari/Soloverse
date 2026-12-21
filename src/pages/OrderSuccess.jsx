import { useState } from "react"
import { Link, useParams } from "react-router"
import OrderActions from "../components/OrderActions.jsx"
import OrderSummary, { CustomerDetails } from "../components/OrderSummary.jsx"
import OrderReceipt, { ReceiptActions } from "../components/OrderReceipt.jsx"
import OrderTimeline from "../components/OrderTimeline.jsx"
import CheckoutProgress from "../components/CheckoutProgress.jsx"
import CopyButton from "../components/CopyButton.jsx"
import Collapse from "../components/Collapse.jsx"
import { ChevronIcon, ListIcon, ReceiptSmallIcon, UserIcon, WhatsAppIcon } from "../components/Icons.jsx"
import { useOrders } from "../hooks/useOrders.js"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"
import { useDrawer } from "../hooks/useStore.js"
import { formatOrderDate, statusLabel } from "../utils/orders.js"
import { storeConfig } from "../data/storeConfig.js"

// Halaman /order-success/:orderId. Pesanan dibaca dari riwayat lokal. Ini rincian pesanan, BUKAN bukti pembayaran.
export default function OrderSuccess() {
  useDocumentTitle("Pesanan Siap Dikirim — SOLEVERSE", "Kirim detail pesananmu ke admin SOLEVERSE lewat WhatsApp untuk dikonfirmasi.", { noindex: true })
  const { orderId } = useParams()
  const { list } = useOrders()
  const { openDrawer } = useDrawer()
  const [receiptOpen, setReceiptOpen] = useState(false)
  const order = list.find((o) => o.id === orderId)

  if (!order) {
    return (
      <main id="main" className="co">
        <div className="co__empty">
          <p className="eyebrow">PESANAN</p>
          <h1 className="co__title">PESANAN TIDAK DITEMUKAN.</h1>
          <p>
            Pesanan <code>{orderId}</code> tidak ada di browser ini. Riwayat hanya tersimpan di perangkat tempat pesanan dibuat dan hilang jika data browser dibersihkan.
          </p>
          <Link className="btn btn--primary" to="/" state={{ scrollTo: "collection" }}>
            LIHAT KOLEKSI
          </Link>
        </div>
      </main>
    )
  }

  const sent = Boolean(order.sentAt)
  return (
    <main id="main" className="co">
      <div className="co__top co__top--center">
        <CheckoutProgress current={4} />
      </div>
      <div className="osuccess">
        <div className="osuccess__head rise">
          <span className="osuccess__icon" aria-hidden="true">
            <svg viewBox="0 0 52 52" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <circle className="osuccess__ring" cx="26" cy="26" r="23" />
              <path className="osuccess__tick" d="M15 27l8 8 14-16" />
            </svg>
          </span>
          <p className="eyebrow">SELESAI</p>
          <h1 className="co__title">PESANANMU SIAP DIKIRIM</h1>
          <div className="osuccess__codebox">
            <span className="osuccess__codelabel">KODE PESANAN</span>
            <strong className="osuccess__code" data-testid="order-code">{order.id}</strong>
            <CopyButton text={order.id} label="SALIN KODE" doneLabel="TERSALIN" />
          </div>
          <p className="osuccess__date">{formatOrderDate(order.createdAt)}</p>
          <span className="osuccess__chip">{statusLabel(order.status)}</span>
        </div>

        <p className="drawer__demo drawer__demo--strong rise rise--2" role="note">
          Pesananmu belum dikonfirmasi. Kirim detail pesanan lewat WhatsApp agar admin bisa memeriksa ketersediaan produk dan memprosesnya.
        </p>

        <div className="osuccess__cta rise rise--2">
          <OrderActions order={order} label={sent ? "KIRIM ULANG KE WHATSAPP" : "KIRIM VIA WHATSAPP"} />
          <p className="osuccess__local" role="status" aria-live="polite">
            <strong>{sent ? "WhatsApp sudah dibuka." : "Pesan belum dikirim ke admin."}</strong>{" "}
            {sent ? "Pastikan kamu menekan kirim di WhatsApp. Jika belum, gunakan Kirim Ulang." : "Tekan tombol di atas, lalu tekan kirim di WhatsApp."}
          </p>
        </div>

        <div className="osuccess__grid rise rise--3">
          <section className="osuccess__card" aria-labelledby="os-items">
            <h2 id="os-items" className="cform__title">
              <ListIcon /> Ringkasan pembelian
            </h2>
            <OrderSummary order={order} />
            <dl className="rprice">
              <div>
                <dt>Ongkos kirim</dt>
                <dd className="rprice__muted">Dikonfirmasi admin</dd>
              </div>
              <div className="rprice__total">
                <dt>Total sementara</dt>
                <dd>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(order.subtotal)}</dd>
              </div>
            </dl>
            <p className="csum__note">{storeConfig.shippingNote} {storeConfig.totalNote}</p>
            {storeConfig.pricesAreDemo && <p className="csum__note csum__note--demo">{storeConfig.priceDemoLabel}. {storeConfig.priceDemoNote}</p>}
          </section>
          <section className="osuccess__card" aria-labelledby="os-cust">
            <h2 id="os-cust" className="cform__title">
              <UserIcon /> Informasi penerima
            </h2>
            <CustomerDetails customer={order.customer} />
          </section>
        </div>

        <section className="osuccess__card rise rise--3" aria-labelledby="os-track">
          <h2 id="os-track" className="cform__title">
            <WhatsAppIcon /> Status pesanan
          </h2>
          <OrderTimeline order={order} />
        </section>

        <section className="osuccess__card rise rise--3" aria-labelledby="os-rcpt">
          <h2 id="os-rcpt" className="cform__title">
            <ReceiptSmallIcon /> Struk
          </h2>
          <button type="button" className="btn btn--ghost btn--sm osuccess__toggle" aria-expanded={receiptOpen} aria-controls="os-receipt" onClick={() => setReceiptOpen((v) => !v)}>
            {receiptOpen ? "TUTUP STRUK" : "LIHAT STRUK"}
            <span className={`chev${receiptOpen ? " is-open" : ""}`}><ChevronIcon /></span>
          </button>
          <Collapse open={receiptOpen} id="os-receipt">
            <OrderReceipt order={order} />
          </Collapse>
          <ReceiptActions order={order} />
        </section>

        <div className="osuccess__foot">
          <Link className="btn btn--primary" to="/" state={{ scrollTo: "collection" }}>
            KEMBALI KE KOLEKSI
          </Link>
          <button type="button" className="btn btn--ghost" onClick={() => openDrawer("orders")}>
            RIWAYAT PESANAN
          </button>
        </div>
        <p className="panel__note">Rincian ini bukan bukti pembayaran. Tidak ada pembayaran online di situs ini; pembayaran diatur manual dengan admin. Pesanan tersimpan di browser ini (localStorage), bukan database online.</p>
      </div>
    </main>
  )
}
