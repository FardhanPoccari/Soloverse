import { Link } from "react-router"
import { formatPrice, getCategoryLabel } from "../utils/catalog.js"
import ProductImage from "./ProductImage.jsx"
import { HeartIcon } from "./Icons.jsx"
import { useWishlist } from "../hooks/useWishlist.js"

// Kartu produk. Efek hover (gambar membesar, kartu terangkat, info muncul)
// murni CSS; di layar sentuh info selalu terlihat.
// View Details membuka halaman detail: /product/:id.
export default function ProductCard({ product }) {
  const href = `/product/${product.id}`
  const wishlist = useWishlist()
  const saved = wishlist.has(product.id)
  return (
    <article className="card">
      <Link className="card__media" to={href} tabIndex={-1} aria-hidden="true">
        <ProductImage product={product} />
        {/* Info tambahan muncul di atas gambar saat hover, jadi tinggi kartu tidak berubah. */}
        <div className="card__reveal">
          <p>{getCategoryLabel(product.category)}</p>
          {product.priceIsDemo && <p>Harga contoh, bukan harga resmi.</p>}
        </div>
      </Link>
      {/* Tombol hati bersaudara dari tautan gambar (bukan di dalamnya), jadi HTML tetap valid. */}
      <button
        type="button"
        className={`card__heart${saved ? " is-active" : ""}`}
        onClick={() => wishlist.toggle(product.id)}
        aria-pressed={saved}
        aria-label={saved ? `Hapus ${product.name} dari favorit` : `Simpan ${product.name} ke favorit`}
      >
        <HeartIcon filled={saved} />
      </button>
      <div className="card__body">
        <p className="card__brand">{product.brand}</p>
        <h3 className="card__name">{product.model}</h3>
        <p className="card__price">
          <span>{formatPrice(product.price)}</span>
          {product.priceIsDemo && <span className="demo-tag">DEMO</span>}
        </p>

        <Link
          className="btn btn--ghost card__btn"
          to={href}
          aria-label={`Lihat detail: ${product.name}`}
        >
          Lihat Detail
        </Link>
      </div>
    </article>
  )
}
