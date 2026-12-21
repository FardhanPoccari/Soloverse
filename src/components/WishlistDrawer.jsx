import { Link } from "react-router"
import Panel from "./Panel.jsx"
import ProductThumb from "./ProductThumb.jsx"
import { TrashIcon } from "./Icons.jsx"
import { useWishlist } from "../hooks/useWishlist.js"
import { useDrawer } from "../hooks/useStore.js"
import { useGoSection } from "../hooks/useGoSection.js"
import { formatPrice } from "../utils/catalog.js"

// Panel wishlist: daftar produk tersimpan, Lihat Detail, hapus, dan lanjut belanja.
export default function WishlistDrawer() {
  const { drawer, closeDrawer } = useDrawer()
  const wishlist = useWishlist()
  const goSection = useGoSection()

  const continueShopping = () => {
    closeDrawer()
    setTimeout(() => goSection("collection"), 60)
  }

  return (
    <Panel open={drawer === "wishlist"} onClose={closeDrawer} title="Favorit">
      {wishlist.count === 0 ? (
        <div className="panel__empty">
          <p>Daftar favorit masih kosong.</p>
          <p>Sneakers yang kamu simpan akan muncul di sini, jadi mudah ditemukan lagi.</p>
          <button type="button" className="btn btn--primary" onClick={continueShopping}>
            LIHAT KOLEKSI
          </button>
        </div>
      ) : (
        <div className="drawer">
          <ul className="drawer__list">
            {wishlist.products.map((p) => (
              <li key={p.id} className="line">
                <Link to={`/product/${p.id}`} onClick={closeDrawer} className="line__media" aria-label={`Buka ${p.name}`}>
                  <ProductThumb product={p} />
                </Link>
                <div className="line__info">
                  <p className="line__brand">{p.brand}</p>
                  <p className="line__name">{p.model}</p>
                  <p className="line__price">
                    <span>{formatPrice(p.price)}</span>
                    {p.priceIsDemo && <span className="demo-tag">DEMO</span>}
                  </p>
                  <div className="line__controls">
                    <Link className="btn btn--ghost btn--small" to={`/product/${p.id}`} onClick={closeDrawer}>
                      Lihat Detail
                    </Link>
                    <button type="button" className="line__remove" onClick={() => wishlist.remove(p.id)} aria-label={`Hapus ${p.name} dari favorit`}>
                      <TrashIcon />
                      Hapus
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <footer className="drawer__foot">
            <button type="button" className="btn btn--ghost" onClick={continueShopping}>
              LANJUT BELANJA
            </button>
          </footer>
        </div>
      )}
    </Panel>
  )
}
