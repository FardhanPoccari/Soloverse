import { useMemo, useState } from "react"
import Panel from "./Panel.jsx"
import OrderActions from "./OrderActions.jsx"
import OrderSummary from "./OrderSummary.jsx"
import OrderReceipt, { ReceiptActions, printReceipt } from "./OrderReceipt.jsx"
import OrderTimeline from "./OrderTimeline.jsx"
import ProductThumb from "./ProductThumb.jsx"
import Collapse from "./Collapse.jsx"
import CopyButton from "./CopyButton.jsx"
import { ChevronIcon, PrintIcon, ReceiptIcon, RepeatIcon, SearchIcon, TrashIcon } from "./Icons.jsx"
import { getProductById } from "../data/products.js"
import { useOrders } from "../hooks/useOrders.js"
import { useCart } from "../hooks/useCart.js"
import { useDrawer } from "../hooks/useStore.js"
import { useGoSection } from "../hooks/useGoSection.js"
import { formatPrice } from "../utils/catalog.js"
import { ORDER_FILTERS, ORDER_STATUSES, formatOrderDate, statusLabel } from "../utils/orders.js"

const tone = (status) =>
  status === "dibatalkan" ? "is-cancel" : status === "selesai" ? "is-done" : status === "menunggu_kirim" ? "is-idle" : status === "menunggu_konfirmasi" ? "is-wait" : "is-run"

// Riwayat pesanan. Tersimpan di localStorage perangkat ini (bukan database online) dan TIDAK terhapus saat panel ditutup.
// Status di sini adalah status LOKAL. Situs tidak terhubung ke admin, jadi tidak tahu status sebenarnya.
export default function OrdersDrawer() {
  const { drawer, closeDrawer, openDrawer } = useDrawer()
  const { list, removeOrder, clearOrders, setStatus } = useOrders()
  const cart = useCart()
  const goSection = useGoSection()
  const [confirm, setConfirm] = useState(null) // id pesanan, atau "all"
  const [openIds, setOpenIds] = useState([])
  const [notice, setNotice] = useState("")
  const [filter, setFilter] = useState("semua")
  const [query, setQuery] = useState("")
  const open = drawer === "orders"

  const counts = useMemo(() => Object.fromEntries(ORDER_FILTERS.map((f) => [f.id, list.filter(f.match).length])), [list])
  const shown = useMemo(() => {
    const f = ORDER_FILTERS.find((x) => x.id === filter) ?? ORDER_FILTERS[0]
    const q = query.trim().toLowerCase()
    return list.filter((o) => f.match(o) && (!q || o.id.toLowerCase().includes(q)))
  }, [list, filter, query])

  const close = () => {
    setConfirm(null)
    setNotice("")
    closeDrawer()
  }
  const continueShopping = () => {
    close()
    setTimeout(() => goSection("collection"), 60)
  }
  const toggleOpen = (id) => setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))

  // Pesan Lagi: tambahkan semua barang pesanan ke keranjang (produk yang sudah tidak ada dilewati).
  const reorder = (o) => {
    let added = 0
    for (const i of o.items) if (cart.addItem(i.productId, i.size, i.quantity)) added += 1
    if (added === 0) {
      setNotice("Produk pada pesanan ini sudah tidak tersedia di katalog.")
      return
    }
    setNotice("")
    openDrawer("cart")
  }

  return (
    <Panel open={open} onClose={close} title="Riwayat Pesanan">
      {list.length === 0 ? (
        <div className="orders-empty">
          <span className="orders-empty__icon" aria-hidden="true">
            <ReceiptIcon />
          </span>
          <h3>BELUM ADA PESANAN</h3>
          <p>Pesanan yang kamu buat dari keranjang akan tersimpan di sini, lengkap dengan struk dan linimasa status.</p>
          <button type="button" className="btn btn--primary" onClick={continueShopping}>
            LIHAT KOLEKSI
          </button>
          <p className="panel__note">Riwayat tersimpan di browser ini saja (localStorage), bukan database online.</p>
        </div>
      ) : (
        <div className="drawer">
          <div className="orders-tools">
            <label className="orders-search">
              <SearchIcon />
              <span className="sr-only">Cari kode pesanan</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari kode pesanan, misal SV-2612" autoComplete="off" />
            </label>
            <div className="orders-filters" role="group" aria-label="Filter status pesanan">
              {ORDER_FILTERS.map((f) => (
                <button key={f.id} type="button" className={`chip${filter === f.id ? " is-active" : ""}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                  {f.label} <span>{counts[f.id]}</span>
                </button>
              ))}
            </div>
          </div>
          <ul className="drawer__list orders">
            <li className="orders__note" role="note">
              <strong>Status ini hanya catatan di browser kamu.</strong> Situs belum terhubung ke admin, jadi tidak tahu apakah pesanan sudah diterima atau diproses. Konfirmasi yang sebenarnya datang dari admin lewat WhatsApp.
            </li>
            {notice && (
              <li className="field__error" role="alert">
                {notice}
              </li>
            )}
            {shown.length === 0 && (
              <li className="orders-none" role="status">
                Tidak ada pesanan yang cocok{query ? ` dengan "${query}"` : ""}
                {filter !== "semua" ? ` pada filter ${ORDER_FILTERS.find((f) => f.id === filter)?.label}` : ""}.
                <button type="button" className="line__remove" onClick={() => { setFilter("semua"); setQuery("") }}>
                  Atur ulang filter
                </button>
              </li>
            )}
            {shown.map((o) => {
              const expanded = openIds.includes(o.id)
              const thumbs = o.items.slice(0, 3)
              return (
                <li key={o.id} className="order-card">
                  <header className="order-card__head">
                    <span>
                      <small>KODE PESANAN</small>
                      <strong className="order-card__code">{o.id}</strong>
                    </span>
                    <time dateTime={o.createdAt}>{formatOrderDate(o.createdAt)}</time>
                  </header>
                  <div className="order-card__body">
                    <span className="order-card__thumbs" aria-hidden="true">
                      {thumbs.map((i, n) => {
                        const p = getProductById(i.productId)
                        return <span key={`${i.productId}-${n}`} className="order-card__thumb">{p ? <ProductThumb product={p} /> : null}</span>
                      })}
                      {o.items.length > 3 && <span className="order-card__more">+{o.items.length - 3}</span>}
                    </span>
                    <dl className="order-card__meta">
                      <div>
                        <dt>Produk</dt>
                        <dd>{o.count} barang</dd>
                      </div>
                      <div>
                        <dt>Total sementara</dt>
                        <dd>{formatPrice(o.subtotal)}</dd>
                      </div>
                    </dl>
                  </div>
                  <p className={`order-card__status ${tone(o.status)}`}>
                    <span className="order-card__dot" aria-hidden="true" />
                    {statusLabel(o.status)}
                    <small>status lokal</small>
                  </p>
                  <div className="order-card__btns">
                    <button type="button" className="btn btn--ghost btn--sm" aria-expanded={expanded} aria-controls={`detail-${o.id}`} onClick={() => toggleOpen(o.id)}>
                      DETAIL PESANAN
                      <span className={`chev${expanded ? " is-open" : ""}`}><ChevronIcon /></span>
                    </button>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => printReceipt(o)}>
                      <PrintIcon /> CETAK STRUK
                    </button>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => reorder(o)}>
                      <RepeatIcon /> PESAN LAGI
                    </button>
                  </div>
                  <Collapse open={expanded} id={`detail-${o.id}`}>
                    <div className="order-card__detail">
                      <h4 className="order-card__h">Produk</h4>
                      <OrderSummary order={o} />
                      <h4 className="order-card__h">Status pesanan</h4>
                      <OrderTimeline order={o} />
                      <div className="field">
                        <label htmlFor={`status-${o.id}`}>Ubah status (catatan pribadi)</label>
                        <select id={`status-${o.id}`} value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                          {ORDER_STATUSES.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                              {s.manual ? " (manual)" : ""}
                            </option>
                          ))}
                        </select>
                        <p className="panel__note">Status bertanda (manual) hanya kamu yang mengatur, sesuai kabar dari admin. Situs tidak mengubahnya otomatis.</p>
                      </div>
                      <h4 className="order-card__h">Struk</h4>
                      <OrderReceipt order={o} />
                      <ReceiptActions order={o} />
                    </div>
                  </Collapse>
                  <OrderActions order={o} label="KIRIM ULANG KE WHATSAPP" />
                  <div className="order-card__row">
                    <CopyButton text={o.id} label="SALIN KODE" doneLabel="TERSALIN" className="line__remove" />
                    {confirm === o.id ? (
                      <span className="order-card__confirm" role="group" aria-label={`Konfirmasi hapus pesanan ${o.id}`}>
                        <span>Hapus pesanan ini?</span>
                        <button type="button" className="line__remove" onClick={() => { removeOrder(o.id); setConfirm(null) }}>
                          <TrashIcon />
                          Ya, hapus
                        </button>
                        <button type="button" className="line__remove" onClick={() => setConfirm(null)}>
                          Batal
                        </button>
                      </span>
                    ) : (
                      <button type="button" className="line__remove" onClick={() => setConfirm(o.id)} aria-label={`Hapus pesanan ${o.id}`}>
                        <TrashIcon />
                        Hapus
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
          <footer className="drawer__foot">
            <button type="button" className="btn btn--ghost" onClick={continueShopping}>
              LANJUT BELANJA
            </button>
            {confirm === "all" ? (
              <div className="order-card__confirm" role="group" aria-label="Konfirmasi hapus seluruh riwayat">
                <span>Hapus SELURUH riwayat ({list.length} pesanan) dari browser ini?</span>
                <button type="button" className="line__remove" onClick={() => { clearOrders(); setConfirm(null) }}>
                  <TrashIcon />
                  Ya, hapus semua
                </button>
                <button type="button" className="line__remove" onClick={() => setConfirm(null)}>
                  Batal
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn--ghost" onClick={() => setConfirm("all")}>
                HAPUS RIWAYAT
              </button>
            )}
            <p className="panel__note">
              Riwayat tersimpan di localStorage browser ini saja (bukan database online): tidak ikut ke perangkat atau browser lain, dan hilang jika data browser dibersihkan. Harga contoh (DEMO), tanpa pembayaran online.
            </p>
          </footer>
        </div>
      )}
    </Panel>
  )
}
