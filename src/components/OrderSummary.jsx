import ProductThumb from "./ProductThumb.jsx"
import { getProductById } from "../data/products.js"
import { formatPrice } from "../utils/catalog.js"

// Daftar barang pesanan dengan foto, brand, nama, ukuran, jumlah, harga satuan, dan subtotal baris.
// Dipakai di halaman ringkasan checkout dan di riwayat pesanan. Foto dibaca dari products.js (bukan disimpan).
export default function OrderSummary({ order }) {
  return (
    <div className="osum">
      <ul className="osum__list">
        {order.items.map((i, n) => {
          const product = getProductById(i.productId)
          return (
            <li key={`${i.productId}-${i.size}-${n}`} className="osum__row">
              <span className="osum__media">{product ? <ProductThumb product={product} /> : <span className="thumb thumb--empty" aria-hidden="true" />}</span>
              <span className="osum__info">
                <small>{i.brand}</small>
                <strong>{i.name}</strong>
                <span>
                  EU {i.size} · {i.quantity} × {formatPrice(i.price)}
                </span>
              </span>
              <span className="osum__line">{formatPrice(i.price * i.quantity)}</span>
            </li>
          )
        })}
      </ul>
      <p className="drawer__sum">
        <span>
          Subtotal <span className="demo-tag">DEMO</span>
          <small>{order.count} barang</small>
        </span>
        <strong>{formatPrice(order.subtotal)}</strong>
      </p>
    </div>
  )
}

export function CustomerDetails({ customer: c }) {
  const rows = [
    ["Nama", c.name],
    ["WhatsApp", c.phone],
    ["Alamat Email", c.email],
    ["Alamat", c.address],
    ["Kecamatan", c.district],
    ["Kota/Kabupaten", c.city],
    ["Provinsi", c.province],
    ["Kode pos", c.postal],
    ["Catatan", c.note],
  ].filter(([, v]) => v)
  return (
    <dl className="order-card__customer">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
