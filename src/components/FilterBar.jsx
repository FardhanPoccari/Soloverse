import { brands } from "../data/brands.js"
import { categories } from "../data/categories.js"
import { SORT_OPTIONS, hasActiveFilters } from "../utils/catalog.js"

// Pencarian, filter brand, filter kategori, urutan, dan tombol reset.
// Komponen ini tidak menyimpan state sendiri: semuanya dikendalikan lewat props.
function Chip({ active, onClick, children }) {
  return (
    <button type="button" className={`chip${active ? " is-active" : ""}`} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  )
}

export default function FilterBar({ filters, count, total, onChange, onReset }) {
  return (
    <div className="filters">
      <div className="filters__top">
        <input
          className="search__input filters__search"
          type="search"
          value={filters.query}
          onChange={(e) => onChange("query", e.target.value)}
          placeholder="Cari nama sneakers"
          aria-label="Cari nama sneakers"
        />
        <label className="filters__sort">
          <span className="visually-hidden">Urutkan</span>
          <select value={filters.sort} onChange={(e) => onChange("sort", e.target.value)}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn--ghost filters__reset" onClick={onReset} disabled={!hasActiveFilters(filters)}>
          Atur ulang filter
        </button>
      </div>

      <div className="filters__row" role="group" aria-label="Filter merek">
        <span className="filters__label">Merek</span>
        <div className="filters__chips">
          <Chip active={!filters.brand} onClick={() => onChange("brand", null)}>
            Semua
          </Chip>
          {brands.map((b) => (
            <Chip key={b.id} active={filters.brand === b.id} onClick={() => onChange("brand", filters.brand === b.id ? null : b.id)}>
              {b.name}
            </Chip>
          ))}
        </div>
      </div>

      <div className="filters__row" role="group" aria-label="Filter kategori">
        <span className="filters__label">Kategori</span>
        <div className="filters__chips">
          <Chip active={!filters.category} onClick={() => onChange("category", null)}>
            Semua
          </Chip>
          {categories.map((c) => (
            <Chip
              key={c.id}
              active={filters.category === c.id}
              onClick={() => onChange("category", filters.category === c.id ? null : c.id)}
            >
              {c.label}
            </Chip>
          ))}
        </div>
      </div>

      <p className="filters__count" role="status" aria-live="polite">
        Menampilkan {count} dari {total} sneakers
      </p>
    </div>
  )
}
