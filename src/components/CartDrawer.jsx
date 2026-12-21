import { Link, useNavigate } from "react-router"
import Panel from "./Panel.jsx"
import ProductThumb from "./ProductThumb.jsx"
import { MinusIcon, PlusIcon, TrashIcon } from "./Icons.jsx"
import { useCart } from "../hooks/useCart.js"
import { useOrders } from "../hooks/useOrders.js"
import { useDrawer } from "../hooks/useStore.js"
import { useGoSection } from "../hooks/useGoSection.js"
import { formatPrice } from "../utils/catalog.js"
import { storeConfig } from "../data/storeConfig.js"

// Panel keranjang. Checkout sendiri ada di halaman /checkout (formulir, ringkasan, konfirmasi).
// Tombol CHECKOUT hanya menutup panel lalu pindah ke halaman itu. Keranjang kosong: tombol dinonaktifkan.
export default function CartDrawer() {
  const { drawer, closeDrawer, openDrawer } = useDrawer()
  const cart = useCart()
  const orders = useOrders()
  const goSection = useGoSection()
  const navigate = useNavigate()
  const open = drawer === "cart"

  const continueShopping = () => {
    closeDrawer()
    setTimeout(() => goSection("collection"), 60)
  }
  const showOrders = () => {
    closeDrawer()
    setTimeout(() => openDrawer("orders"), 60)
  }
  const goCheckout = () => {
    if (!cart.items.length) return
    closeDrawer()
    navigate("/checkout")
  }

  return (
    <Panel open={open} onClose={closeDrawer} title="Keranjang">
      {cart.items.length === 0 ? (
        <div className="panel__empty">
          <p>Keranjang masih kosong.</p>
          <p>Pilih sneakers dari koleksi untuk memulai.</p>
          <button type="button" className="btn btn--primary" disabled aria-disabled="true">
            LANJUT KE CHECKOUT
          </button>
          <button type="button" className="btn btn--ghost" onClick={continueShopping}>
            LIHAT KOLEKSI
          </button>
        </div>
      ) : (
        <div className="drawer">
          <ul className="drawer__list">
            {cart.items.map((i) => (
              <li key={i.key} className="line">
                <Link to={`/product/${i.productId}`} onClick={closeDrawer} className="line__media" aria-label={`Buka ${i.name}`}>
                  <ProductThumb product={i.product} />
                </Link>
                <div className="line__info">
                  <p className="line__brand">{i.brand}</p>
                  <Link to={`/product/${i.productId}`} onClick={closeDrawer} className="line__name">
                    {i.model}
                  </Link>
                  <p className="line__meta">Ukuran EU {i.size}</p>
                  <p className="line__price">
                    <span>{formatPrice(i.price)}</span>
                    <span className="demo-tag">DEMO</span>
                  </p>
                  <div className="line__controls">
                    <div className="qty" role="group" aria-label={`Jumlah ${i.name}, ukuran ${i.size}`}>
                      <button
                        type="button"
                        onClick={() => cart.setQuantity(i.key, i.quantity - 1)}
                        disabled={i.quantity <= 1}
                        aria-label="Kurangi jumlah"
                      >
                        <MinusIcon />
                      </button>
                      <output aria-live="polite">{i.quantity}</output>
                      <button
                        type="button"
                        onClick={() => cart.setQuantity(i.key, i.quantity + 1)}
                        disabled={i.quantity >= cart.maxQuantity}
                        aria-label="Tambah jumlah"
                      >
                        <PlusIcon />
                      </button>
                    </div>
                    <button type="button" className="line__remove" onClick={() => cart.removeItem(i.key)} aria-label={`Hapus ${i.name} ukuran ${i.size} dari keranjang`}>
                      <TrashIcon />
                      Hapus
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <footer className="drawer__foot">
            <p className="drawer__sum">
              <span>
                Subtotal <span className="demo-tag">DEMO</span>
                <small>{cart.count} barang</small>
              </span>
              <strong aria-live="polite">{formatPrice(cart.subtotal)}</strong>
            </p>
            <button type="button" className="btn btn--primary" onClick={goCheckout}>
              LANJUT KE CHECKOUT
            </button>
            <button type="button" className="btn btn--ghost" onClick={continueShopping}>
              LANJUT BELANJA
            </button>
            {orders.count > 0 && (
              <button type="button" className="btn btn--ghost" onClick={showOrders}>
                PESANAN SAYA ({orders.count})
              </button>
            )}
            <p className="panel__note">{storeConfig.shippingNote} Tanpa pembayaran online. {storeConfig.pricesAreDemo ? storeConfig.priceDemoNote : ""}</p>
          </footer>
        </div>
      )}
    </Panel>
  )
}
