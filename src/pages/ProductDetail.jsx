import { useMemo, useState } from "react"
import { Link, useParams } from "react-router"
import ProductGallery from "../components/ProductGallery.jsx"
import ProductViewer from "../components/ProductViewer.jsx"
import ProductCard from "../components/ProductCard.jsx"
import { HeartIcon, MinusIcon, PlusIcon } from "../components/Icons.jsx"
import { useCart } from "../hooks/useCart.js"
import { useWishlist } from "../hooks/useWishlist.js"
import { useDrawer } from "../hooks/useStore.js"
import { demoSizes, getProductById, products } from "../data/products.js"
import { useCatalog } from "../hooks/useCatalog.js"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"
import { productSeo } from "../data/seoPages.js"
import { formatPrice, getCategoryLabel } from "../utils/catalog.js"
import NotFound from "./NotFound.jsx"

const RELATED_COUNT = 4

// Produk lain: brand yang sama dulu, lalu kategori yang sama, lalu sisanya sesuai urutan toko.
function pickRelated(product) {
  const others = products.filter((p) => p.id !== product.id)
  const score = (p) => (p.brandId === product.brandId ? 2 : 0) + (p.category === product.category ? 1 : 0)
  return others
    .map((p, i) => ({ p, i }))
    .sort((a, b) => score(b.p) - score(a.p) || a.i - b.i)
    .slice(0, RELATED_COUNT)
    .map((x) => x.p)
}

function Breadcrumb({ product }) {
  const { applyBrand } = useCatalog()
  return (
    <nav className="crumbs" aria-label="Jejak halaman">
      <ol>
        <li>
          <Link to="/">Beranda</Link>
        </li>
        <li>
          <Link to="/" state={{ scrollTo: "collection" }}>
            Koleksi
          </Link>
        </li>
        <li>
          <Link to="/" state={{ scrollTo: "collection" }} onClick={() => applyBrand(product.brandId)}>
            {product.brand}
          </Link>
        </li>
        <li aria-current="page">{product.model}</li>
      </ol>
    </nav>
  )
}

function SizePicker({ size, onChange }) {
  return (
    <fieldset className="sizes">
      <legend>
        Pilihan ukuran <span className="demo-tag">DEMO</span>
      </legend>
      <div className="sizes__row">
        {demoSizes.map((s) => (
          <label key={s} className={`size${size === s ? " is-active" : ""}`}>
            <input type="radio" name="size" value={s} checked={size === s} onChange={() => onChange(s)} />
            <span>{s}</span>
          </label>
        ))}
      </div>
      <p className="sizes__note">
        {size ? `Ukuran EU ${size} dipilih. ` : "Pilih ukuran dulu untuk menambahkan ke keranjang. "}
        Ukuran ini contoh tampilan dan belum terhubung ke stok.
      </p>
    </fieldset>
  )
}

function ProductNav({ product }) {
  const i = products.findIndex((p) => p.id === product.id)
  const prev = products[(i - 1 + products.length) % products.length]
  const next = products[(i + 1) % products.length]
  return (
    <nav className="pnav" aria-label="Produk sebelumnya dan berikutnya">
      <Link className="pnav__link" to={`/product/${prev.id}`} rel="prev">
        <small>← Sebelumnya</small>
        <span>
          {prev.brand} {prev.model}
        </span>
      </Link>
      <Link className="pnav__link pnav__link--next" to={`/product/${next.id}`} rel="next">
        <small>Berikutnya →</small>
        <span>
          {next.brand} {next.model}
        </span>
      </Link>
    </nav>
  )
}

function Detail({ product }) {
  const seo = productSeo(product)
  useDocumentTitle(seo.title, seo.description, { path: seo.path, image: seo.image, jsonLd: seo.jsonLd })
  const related = useMemo(() => pickRelated(product), [product])
  const hasFacts = product.facts.length > 0
  const cart = useCart()
  const wishlist = useWishlist()
  const { notifyAdded } = useDrawer()
  const [size, setSize] = useState(null)
  const [qty, setQty] = useState(1)
  const saved = wishlist.has(product.id)

  const addToCart = () => {
    if (!size || !cart.addItem(product.id, size, qty)) return
    // Pop-up melayang (lihat CartToast.jsx), terlihat di posisi scroll mana pun.
    notifyAdded({ productId: product.id, name: product.name, size, qty })
  }

  return (
    <main id="main" className="pd">
      <div className="pd__top">
        <Breadcrumb product={product} />
        <Link className="pd__back" to="/" state={{ scrollTo: "collection" }}>
          ← Kembali ke koleksi
        </Link>
      </div>

      <div className="pd__grid">
        <ProductGallery product={product} />

        <div className="pd__info">
          <p className="pd__brand">{product.brand}</p>
          <h1 className="pd__name">{product.model}</h1>

          <p className="pd__price">
            <span>{formatPrice(product.price)}</span>
            {product.priceIsDemo && <span className="demo-tag">DEMO</span>}
          </p>
          {product.priceIsDemo && <p className="pd__pricenote">Harga contoh untuk tampilan toko, bukan harga resmi.</p>}

          <p className="pd__cat">
            <span className="chip chip--static">{getCategoryLabel(product.category)}</span>
          </p>

          <p className="pd__desc">{product.description}</p>
          {product.imageQuality?.temporary && (
            <p className="pd__temp" role="note">
              <strong>Foto sementara.</strong> Resolusi file {product.imageQuality.px} px, di bawah standar katalog 1200 px. Foto tidak diperbesar dan akan diganti setelah foto beresolusi tinggi tersedia.
            </p>
          )}

          <SizePicker size={size} onChange={setSize} />

          <div className="pd__qty">
            <span id="pd-qty-label">Jumlah</span>
            <div className="qty" role="group" aria-labelledby="pd-qty-label">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Kurangi jumlah">
                <MinusIcon />
              </button>
              <output aria-live="polite">{qty}</output>
              <button type="button" onClick={() => setQty((q) => Math.min(cart.maxQuantity, q + 1))} disabled={qty >= cart.maxQuantity} aria-label="Tambah jumlah">
                <PlusIcon />
              </button>
            </div>
          </div>

          <div className="pd__actions">
            <button type="button" className="btn btn--primary" onClick={addToCart} disabled={!size} aria-describedby="pd-cart-hint">
              TAMBAH KE KERANJANG
            </button>
            <button
              type="button"
              className={`btn btn--ghost pd__wish${saved ? " is-active" : ""}`}
              onClick={() => wishlist.toggle(product.id)}
              aria-pressed={saved}
            >
              <HeartIcon filled={saved} />
              {saved ? "TERSIMPAN" : "FAVORIT"}
            </button>
            <a className="btn btn--ghost" href="#viewer-3d">
              LIHAT 3D
            </a>
          </div>
          <p id="pd-cart-hint" className="pd__soon">
            {size ? "Siap ditambahkan ke keranjang." : "Pilih ukuran untuk mengaktifkan tombol keranjang."}
          </p>
          <dl className="specs">
            <div>
              <dt>Merek</dt>
              <dd>{product.brand}</dd>
            </div>
            <div>
              <dt>Model</dt>
              <dd>{product.model}</dd>
            </div>
            <div>
              <dt>Kategori</dt>
              <dd>{getCategoryLabel(product.category)} (pengelompokan toko)</dd>
            </div>
            <div>
              <dt>Harga</dt>
              <dd>
                {formatPrice(product.price)} {product.priceIsDemo && "(DEMO)"}
              </dd>
            </div>
            {hasFacts &&
              product.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>
                    {f.value}
                    <small> Sumber: {f.source}</small>
                  </dd>
                </div>
              ))}
          </dl>
          {!hasFacts && (
            <p className="specs__note">
              Belum ada informasi produk yang terverifikasi. Material, teknologi, dan spesifikasi lain akan tampil di sini
              setelah ada sumber resmi.
            </p>
          )}
        </div>
      </div>

      <ProductViewer product={product} />

      <ProductNav product={product} />

      <section className="pd__related" aria-labelledby="related-title">
        <h2 id="related-title" className="pd__related-title">
          JELAJAHI SNEAKERS LAINNYA.
        </h2>
        <div className="grid">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </main>
  )
}

// /product/:id. Id yang tidak dikenal menampilkan halaman Not Found.
export default function ProductDetail() {
  const { id } = useParams()
  const product = getProductById(id)
  if (!product) return <NotFound productId={id} />
  return <Detail key={product.id} product={product} />
}
