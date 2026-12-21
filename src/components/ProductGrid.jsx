import ProductCard from "./ProductCard.jsx"

// Grid produk responsif. Jika tidak ada hasil, tampil pesan dan tombol reset.
export default function ProductGrid({ products, onReset }) {
  if (products.length === 0) {
    return (
      <div className="grid-empty">
        <p>Belum ada sneakers yang cocok dengan filter ini. Coba ganti kata kunci atau atur ulang filter.</p>
        <button type="button" className="btn btn--primary" onClick={onReset}>
          ATUR ULANG FILTER
        </button>
      </div>
    )
  }
  return (
    <div className="grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
