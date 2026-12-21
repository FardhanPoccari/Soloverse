import { storeConfig } from "../data/storeConfig.js"
import { formatPrice } from "../utils/catalog.js"
import { formatOrderDate, statusLabel } from "../utils/orders.js"
import CopyButton from "./CopyButton.jsx"
import { DownloadIcon, PrintIcon } from "./Icons.jsx"

const placeOf = (c) => [c.address, c.district && `Kec. ${c.district}`, c.city, c.province, c.postal].filter(Boolean).join(", ")

// Struk digital bergaya invoice retail. Ini RINCIAN PESANAN, bukan bukti pembayaran: tidak ada pembayaran di situs ini.
export default function OrderReceipt({ order }) {
  const c = order.customer
  return (
    <article className="receipt" aria-label={`Struk pesanan ${order.id}`}>
      <header className="receipt__head">
        <div>
          <p className="receipt__brand">{storeConfig.storeName}</p>
          <p className="receipt__title">STRUK PESANAN</p>
        </div>
        <div className="receipt__meta">
          <p className="receipt__code">{order.id}</p>
          <p className="receipt__date">{formatOrderDate(order.createdAt)}</p>
          <p className="receipt__chip">{statusLabel(order.status)}</p>
        </div>
      </header>

      <div className="receipt__cols">
        <dl className="receipt__cust">
          <div>
            <dt>Pemesan</dt>
            <dd>{c.name}</dd>
          </div>
          <div>
            <dt>WhatsApp</dt>
            <dd>{c.phone}</dd>
          </div>
          {c.email && (
            <div>
              <dt>Alamat Email</dt>
              <dd>{c.email}</dd>
            </div>
          )}
        </dl>
        <dl className="receipt__cust">
          <div>
            <dt>Dikirim ke</dt>
            <dd>{placeOf(c)}</dd>
          </div>
          {c.note && (
            <div>
              <dt>Catatan</dt>
              <dd>{c.note}</dd>
            </div>
          )}
        </dl>
      </div>

      <table className="receipt__table">
        <thead>
          <tr>
            <th scope="col">Produk</th>
            <th scope="col" className="num">Ukuran</th>
            <th scope="col" className="num">Jml</th>
            <th scope="col" className="num">Harga</th>
            <th scope="col" className="num">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i, n) => (
            <tr key={`${i.productId}-${i.size}-${n}`}>
              <td>
                <small>{i.brand}</small>
                {i.name}
              </td>
              <td className="num" data-l="Ukuran">EU {i.size}</td>
              <td className="num" data-l="Jumlah">{i.quantity}</td>
              <td className="num" data-l="Harga">{formatPrice(i.price)}</td>
              <td className="num" data-l="Subtotal">{formatPrice(i.price * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="receipt__sum">
        <div>
          <dt>Jumlah barang</dt>
          <dd>{order.count}</dd>
        </div>
        <div>
          <dt>Subtotal</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
        </div>
        <div>
          <dt>Ongkos kirim</dt>
          <dd>Dikonfirmasi admin</dd>
        </div>
        <div className="receipt__total">
          <dt>Total sementara</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
        </div>
      </dl>

      <p className="receipt__foot">
        {storeConfig.pricesAreDemo && <>{storeConfig.priceDemoLabel}. </>}
        Struk ini rincian pesanan, bukan bukti pembayaran. Status di atas hanya status lokal di browser. {storeConfig.shippingNote} {storeConfig.totalNote}
      </p>
      <p className="receipt__thanks">TERIMA KASIH</p>
    </article>
  )
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m])

// Dokumen cetak (terang, ukuran A4, tidak terpotong). Dipakai untuk CETAK STRUK dan SIMPAN PDF.
export function buildReceiptHtml(order) {
  const c = order.customer
  const rows = order.items
    .map(
      (i) =>
        `<tr><td><small>${esc(i.brand)}</small>${esc(i.name)}</td><td class="n">EU ${esc(i.size)}</td><td class="n">${i.quantity}</td><td class="n">${esc(formatPrice(i.price))}</td><td class="n">${esc(formatPrice(i.price * i.quantity))}</td></tr>`,
    )
    .join("")
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Struk-${esc(order.id)}</title><style>
  @page{size:A4;margin:16mm}
  *{box-sizing:border-box}
  body{font:13px/1.5 "Helvetica Neue",Arial,sans-serif;color:#111;margin:0;max-width:720px;margin-inline:auto;padding:8px}
  .bar{height:6px;background:#A8D957;margin-bottom:18px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;border-bottom:1px solid #111;padding-bottom:14px}
  h1{font-size:26px;letter-spacing:.14em;margin:0}.t{font-size:11px;letter-spacing:.2em;color:#555;margin:4px 0 0}
  .r{text-align:right}.code{font-size:18px;font-weight:700;letter-spacing:.06em;margin:0}.muted{color:#555;margin:2px 0}
  .chip{display:inline-block;margin-top:6px;padding:3px 10px;border:1px solid #111;border-radius:99px;font-size:11px;font-weight:700}
  .cols{display:flex;gap:24px;margin:18px 0}.cols>div{flex:1;min-width:0}
  h2{font-size:10px;letter-spacing:.18em;color:#555;margin:0 0 4px;text-transform:uppercase}p{margin:2px 0}
  table{width:100%;border-collapse:collapse;margin-top:6px}th{font-size:10px;letter-spacing:.12em;text-transform:uppercase;text-align:left;border-bottom:1px solid #111;padding:6px 4px}
  td{padding:8px 4px;border-bottom:1px solid #ddd;vertical-align:top}tr{break-inside:avoid}td small{display:block;color:#555;font-size:10px;letter-spacing:.1em;text-transform:uppercase}
  .n{text-align:right;white-space:nowrap}th.n{text-align:right}
  .sum{width:260px;margin:14px 0 0 auto}.sum div{display:flex;justify-content:space-between;padding:3px 0}.sum .tot{border-top:1px solid #111;margin-top:6px;padding-top:8px;font-size:16px;font-weight:700}
  .foot{margin-top:22px;padding-top:12px;border-top:1px dashed #888;font-size:11px;color:#444}.thx{text-align:center;letter-spacing:.3em;font-weight:700;margin-top:16px}
  </style></head><body>
  <div class="bar"></div>
  <div class="head"><div><h1>${esc(storeConfig.storeName)}</h1><p class="t">STRUK PESANAN</p></div>
  <div class="r"><p class="code">${esc(order.id)}</p><p class="muted">${esc(formatOrderDate(order.createdAt))}</p><span class="chip">${esc(statusLabel(order.status))}</span></div></div>
  <div class="cols"><div><h2>Pemesan</h2><p><b>${esc(c.name)}</b></p><p>WhatsApp: ${esc(c.phone)}</p>${c.email ? `<p>${esc(c.email)}</p>` : ""}</div>
  <div><h2>Dikirim ke</h2><p>${esc(placeOf(c))}</p>${c.note ? `<p class="muted">Catatan: ${esc(c.note)}</p>` : ""}</div></div>
  <table><thead><tr><th>Produk</th><th class="n">Ukuran</th><th class="n">Jml</th><th class="n">Harga</th><th class="n">Subtotal</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="sum"><div><span>Jumlah barang</span><span>${order.count}</span></div><div><span>Subtotal</span><span>${esc(formatPrice(order.subtotal))}</span></div><div><span>Ongkos kirim</span><span>Dikonfirmasi admin</span></div><div class="tot"><span>Total sementara</span><span>${esc(formatPrice(order.subtotal))}</span></div></div>
  <p class="foot">${storeConfig.pricesAreDemo ? esc(storeConfig.priceDemoLabel) + ". " : ""}Struk ini rincian pesanan, bukan bukti pembayaran. Status di atas hanya status lokal di browser. ${esc(storeConfig.shippingNote)} ${esc(storeConfig.totalNote)}</p>
  <p class="thx">TERIMA KASIH</p></body></html>`
}

// Cetak atau simpan sebagai PDF lewat dialog cetak browser (iframe tersembunyi, tanpa popup).
// Judul halaman diset sementara supaya nama berkas PDF bawaan menjadi Struk-<kode>.
export function printReceipt(order) {
  const frame = document.createElement("iframe")
  frame.setAttribute("aria-hidden", "true")
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"
  document.body.appendChild(frame)
  const doc = frame.contentWindow.document
  doc.open()
  doc.write(buildReceiptHtml(order))
  doc.close()
  const prevTitle = document.title
  document.title = `Struk-${order.id}`
  setTimeout(() => {
    frame.contentWindow.focus()
    frame.contentWindow.print()
    document.title = prevTitle
    setTimeout(() => frame.remove(), 1500)
  }, 150)
}

// Tiga aksi struk: CETAK STRUK, SIMPAN PDF (dialog cetak, pilih "Simpan sebagai PDF"), SALIN KODE PESANAN.
export function ReceiptActions({ order }) {
  return (
    <div className="rcpt-actions">
      <button type="button" className="btn btn--primary btn--sm" onClick={() => printReceipt(order)}>
        <PrintIcon /> CETAK STRUK
      </button>
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => printReceipt(order)}>
        <DownloadIcon /> SIMPAN PDF
      </button>
      <CopyButton text={order.id} label="SALIN KODE PESANAN" doneLabel="KODE TERSALIN" />
      <p className="rcpt-actions__hint">SIMPAN PDF membuka dialog cetak browser. Pilih tujuan "Simpan sebagai PDF".</p>
    </div>
  )
}
