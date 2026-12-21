import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import Panel from "./Panel.jsx"
import { brands } from "../data/brands.js"
import { searchSections } from "../data/navigation.js"
import { useCatalog } from "../hooks/useCatalog.js"
import { filterProducts, formatPrice, getCategoryLabel, normalize } from "../utils/catalog.js"
import { useGoSection } from "../hooks/useGoSection.js"

const MAX_PRODUCTS = 6

// Pencarian langsung: hasil berubah setiap kali pengunjung mengetik.
// Mencari nama produk, nama model, dan nama brand, ditambah bagian halaman.
export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState("")
  const { products, showBrand, showSearch } = useCatalog()
  const navigate = useNavigate()
  const goSection = useGoSection()

  const q = query.trim()

  const matchedProducts = useMemo(
    () => (q ? filterProducts(products, { brand: null, category: null, query: q }) : []),
    [products, q],
  )

  const matchedOthers = useMemo(() => {
    const nq = normalize(q)
    const items = [
      ...brands.map((b) => ({ key: `brand-${b.id}`, label: b.name, hint: "Merek", run: () => showBrand(b.id) })),
      ...searchSections.map((s) => ({ key: `sec-${s.id}`, label: s.label, hint: s.hint, run: () => goSection(s.id) })),
    ]
    return nq ? items.filter((i) => normalize(i.label).includes(nq)) : items
  }, [q, showBrand, goSection])

  // Tutup panel dulu, lalu jalankan aksinya agar halaman tidak bergulir di balik panel.
  const after = (fn) => {
    onClose()
    setTimeout(fn, 60)
  }

  const submit = (e) => {
    e.preventDefault()
    if (q) after(() => showSearch(q))
  }

  const shown = matchedProducts.slice(0, MAX_PRODUCTS)

  return (
    <Panel open={open} onClose={() => { setQuery(""); onClose() }} title="Cari Sneakers" side="top">
      <form onSubmit={submit} role="search">
        <input
          className="search__input"
          type="search"
          placeholder="Cari sneakers, model, atau merek"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          // Esc bawaan kolom pencarian hanya menghapus teks; di sini Esc langsung menutup panel.
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault()
              setQuery("")
              onClose()
            }
          }}
          autoFocus
          aria-label="Kata kunci pencarian"
        />
      </form>

      <div role="status" aria-live="polite" className="visually-hidden">
        {q ? `${matchedProducts.length} sneakers ditemukan` : ""}
      </div>

      {q && (
        <>
          <h3 className="search__group">Sneakers</h3>
          <ul className="search__list">
            {shown.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => after(() => navigate(`/product/${p.id}`))}>
                  <span>{p.name}</span>
                  <small>
                    {getCategoryLabel(p.category)}, {formatPrice(p.price)} DEMO
                  </small>
                </button>
              </li>
            ))}
            {shown.length === 0 && (
              <li className="search__empty">Tidak ada sneakers untuk “{q}”. Coba nama merek atau model, misalnya Samba.</li>
            )}
          </ul>
          {matchedProducts.length > 0 && (
            <button type="button" className="btn btn--primary search__all" onClick={() => after(() => showSearch(q))}>
              LIHAT {matchedProducts.length} HASIL DI KATALOG
            </button>
          )}
        </>
      )}

      {matchedOthers.length > 0 && (
        <>
          <h3 className="search__group">{q ? "Merek dan bagian halaman" : "Pintasan"}</h3>
          <ul className="search__list">
            {matchedOthers.map((r) => (
              <li key={r.key}>
                <button type="button" onClick={() => after(r.run)}>
                  <span>{r.label}</span>
                  <small>{r.hint}</small>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  )
}
