import { Link } from "react-router"
import { products } from "../data/products.js"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"

// Halaman 404: dipakai untuk alamat yang tidak dikenal dan untuk produk yang tidak ada.
// Memberi jalan keluar yang jelas: kembali ke katalog atau pilih salah satu produk.
export default function NotFound({ productId = null }) {
  useDocumentTitle("Halaman Tidak Ditemukan — SOLEVERSE", "Halaman yang kamu cari tidak ditemukan di SOLEVERSE. Kembali ke koleksi untuk menjelajahi sneakers pilihan.", { noindex: true })

  return (
    <main id="main" className="nf">
      <p className="nf__code" aria-hidden="true">
        404
      </p>
      <div className="nf__body">
        <p className="eyebrow">TIDAK DITEMUKAN</p>
        <h1 className="nf__title">HALAMAN TIDAK DITEMUKAN.</h1>
        <p className="nf__text">
          {productId ? (
            <>
              Produk dengan alamat <code>{productId}</code> tidak ada di katalog SOLEVERSE. Mungkin alamatnya salah
              ketik, atau produknya belum tersedia.
            </>
          ) : (
            "Halaman yang kamu cari tidak ada. Mungkin alamatnya salah ketik atau halamannya sudah dipindahkan."
          )}
        </p>
        <div className="nf__actions">
          <Link className="btn btn--primary" to="/" state={{ scrollTo: "collection" }}>
            KEMBALI KE KOLEKSI
          </Link>
          <Link className="btn btn--ghost" to="/">
            KE BERANDA
          </Link>
        </div>

        <h2 className="nf__sub">Atau langsung lihat sneakers ini</h2>
        <ul className="nf__list">
          {products.map((p) => (
            <li key={p.id}>
              <Link to={`/product/${p.id}`}>
                <span>{p.brand}</span> {p.model}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
