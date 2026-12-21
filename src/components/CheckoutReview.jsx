import ProductThumb from "./ProductThumb.jsx"
import { getProductById } from "../data/products.js"
import { formatPrice } from "../utils/catalog.js"
import { storeConfig } from "../data/storeConfig.js"
import { ListIcon, NoteIcon, PhoneIcon, PinIcon, ReceiptSmallIcon, UserIcon } from "./Icons.jsx"

function Card({ icon: Icon, title, children, wide }) {
  return (
    <section className={`rcard${wide ? " rcard--wide" : ""}`}>
      <h3 className="rcard__title">
        <Icon />
        {title}
      </h3>
      {children}
    </section>
  )
}

// Langkah REVIEW: kartu informasi pelanggan, WhatsApp, alamat, catatan, daftar produk, dan ringkasan harga.
export default function CheckoutReview({ draft }) {
  const c = draft.customer
  return (
    <div className="review">
      <p className="review__lead" role="note">
        Periksa sekali lagi. Pesanan baru dibuat setelah kamu menekan KONFIRMASI PESANAN, lalu detailnya kamu kirim ke admin lewat WhatsApp. Tidak ada pembayaran online.
      </p>
      <div className="review__grid">
        <Card icon={UserIcon} title="Informasi pelanggan">
          <p className="rcard__main">{c.name}</p>
          <p className="rcard__sub">{c.email || "Email tidak diisi"}</p>
        </Card>
        <Card icon={PhoneIcon} title="Nomor WhatsApp">
          <p className="rcard__main">{c.phone}</p>
          <p className="rcard__sub">Admin menghubungimu lewat nomor ini.</p>
        </Card>
        <Card icon={PinIcon} title="Alamat pengiriman" wide>
          <p className="rcard__main">{c.address}</p>
          <p className="rcard__sub">
            Kec. {c.district}, {c.city}, {c.province}
            {c.postal ? ` ${c.postal}` : ""}
          </p>
        </Card>
        <Card icon={NoteIcon} title="Catatan pesanan" wide>
          <p className={c.note ? "rcard__main" : "rcard__sub"}>{c.note || "Tidak ada catatan."}</p>
        </Card>
        <Card icon={ListIcon} title="Daftar produk" wide>
          <ul className="rlist">
            {draft.items.map((i, n) => {
              const product = getProductById(i.productId)
              return (
                <li key={`${i.productId}-${i.size}-${n}`} className="rlist__row">
                  <span className="rlist__media">{product ? <ProductThumb product={product} /> : null}</span>
                  <span className="rlist__info">
                    <small>{i.brand}</small>
                    <strong>{i.name}</strong>
                    <span>
                      EU {i.size} · Jumlah {i.quantity} · {formatPrice(i.price)} / pasang
                    </span>
                  </span>
                  <span className="rlist__line">{formatPrice(i.price * i.quantity)}</span>
                </li>
              )
            })}
          </ul>
        </Card>
        <Card icon={ReceiptSmallIcon} title="Ringkasan harga" wide>
          <dl className="rprice">
            <div>
              <dt>Jumlah barang</dt>
              <dd>{draft.count}</dd>
            </div>
            <div>
              <dt>
                Subtotal {storeConfig.pricesAreDemo && <span className="demo-tag">DEMO</span>}
              </dt>
              <dd>{formatPrice(draft.subtotal)}</dd>
            </div>
            <div>
              <dt>Ongkos kirim</dt>
              <dd className="rprice__muted">Dikonfirmasi admin</dd>
            </div>
            <div className="rprice__total">
              <dt>Total sementara</dt>
              <dd>{formatPrice(draft.subtotal)}</dd>
            </div>
          </dl>
          <p className="rcard__sub">{storeConfig.shippingNote} {storeConfig.totalNote}</p>
        </Card>
      </div>
    </div>
  )
}
