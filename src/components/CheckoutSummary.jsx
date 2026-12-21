import { useState } from "react"
import ProductThumb from "./ProductThumb.jsx"
import { formatPrice } from "../utils/catalog.js"
import { storeConfig } from "../data/storeConfig.js"

// Ringkasan pesanan di kolom kanan (sticky di desktop). Di layar kecil bisa dibuka/tutup.
// Ongkos kirim TIDAK dihitung dan tidak dikarang: ditulis "dikonfirmasi admin". Total = subtotal barang saja.
export default function CheckoutSummary({ items, count, subtotal, children }) {
  const [open, setOpen] = useState(false)
  return (
    <aside className="csum" aria-label="Ringkasan pesanan">
      <button type="button" className="csum__toggle" aria-expanded={open} aria-controls="csum-body" onClick={() => setOpen((v) => !v)}>
        <span>
          Ringkasan pesanan <small>{count} barang</small>
        </span>
        <strong>{formatPrice(subtotal)}</strong>
        <span className="csum__chev" aria-hidden="true" />
      </button>
      <h2 className="csum__title">RINGKASAN PESANAN</h2>
      <div id="csum-body" className={`csum__body${open ? " is-open" : ""}`}>
        <ul className="csum__list">
          {items.map((i) => (
            <li key={i.key ?? `${i.productId}-${i.size}`} className="csum__row">
              <span className="csum__media">
                <ProductThumb product={i.product} />
                <em className="csum__qty" aria-hidden="true">{i.quantity}</em>
              </span>
              <span className="csum__info">
                <small>{i.brand}</small>
                <strong>{i.model ?? i.name}</strong>
                <span>EU {i.size} · {i.quantity} × {formatPrice(i.price)}</span>
              </span>
              <span className="csum__line">{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="csum__totals">
          <div>
            <dt>Jumlah barang</dt>
            <dd data-testid="sum-count">{count}</dd>
          </div>
          <div>
            <dt>
              Subtotal {storeConfig.pricesAreDemo && <span className="demo-tag">DEMO</span>}
            </dt>
            <dd data-testid="sum-subtotal">{formatPrice(subtotal)}</dd>
          </div>
          <div>
            <dt>Ongkos kirim</dt>
            <dd className="csum__muted">Dikonfirmasi admin</dd>
          </div>
          <div className="csum__total">
            <dt>Total sementara</dt>
            <dd data-testid="sum-total">{formatPrice(subtotal)}</dd>
          </div>
        </dl>
        <p className="csum__note">{storeConfig.shippingNote} {storeConfig.totalNote}</p>
        {storeConfig.pricesAreDemo && <p className="csum__note csum__note--demo">{storeConfig.priceDemoLabel}. {storeConfig.priceDemoNote}</p>}
      </div>
      {children}
    </aside>
  )
}
