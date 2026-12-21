import { createContext, useCallback, useMemo, useState } from "react"
import { products } from "../data/products.js"
import { useGoSection } from "../hooks/useGoSection.js"
import { DEFAULT_FILTERS, filterProducts, sortProducts } from "../utils/catalog.js"

// Satu sumber kebenaran untuk katalog: filter dan hasilnya.
// Dipasang di level App (bukan Home) supaya filter tetap tersimpan saat pengunjung
// membuka halaman detail produk lalu kembali ke katalog.
// Dipakai bersama oleh Brand Showcase, FilterBar, ProductGrid, SearchOverlay, dan halaman detail.
export const CatalogContext = createContext(null)

export function CatalogProvider({ children }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const goSection = useGoSection()

  const visible = useMemo(
    () => sortProducts(filterProducts(products, filters), filters.sort),
    [filters],
  )

  const setFilter = useCallback((key, value) => {
    setFilters((f) => ({ ...f, [key]: value }))
  }, [])

  // Klik brand yang sama sekali lagi menghapus pilihan.
  const toggleBrand = useCallback((id) => {
    setFilters((f) => ({ ...f, brand: f.brand === id ? null : id }))
  }, [])

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), [])

  // Atur filter brand saja (tanpa berpindah halaman). Dipakai breadcrumb halaman detail.
  const applyBrand = useCallback((id) => {
    setFilters({ ...DEFAULT_FILTERS, brand: id })
  }, [])

  // Pilih brand lalu bawa pengunjung ke katalog (dari halaman mana pun).
  const showBrand = useCallback(
    (id) => {
      setFilters({ ...DEFAULT_FILTERS, brand: id })
      goSection("collection")
    },
    [goSection],
  )

  const showAllBrands = useCallback(() => {
    setFilters((f) => ({ ...f, brand: null }))
    goSection("collection")
  }, [goSection])

  // Tampilkan hasil pencarian di katalog.
  const showSearch = useCallback(
    (query) => {
      setFilters({ ...DEFAULT_FILTERS, query })
      goSection("collection")
    },
    [goSection],
  )

  const value = useMemo(
    () => ({
      products,
      filters,
      visible,
      setFilter,
      toggleBrand,
      resetFilters,
      applyBrand,
      showBrand,
      showAllBrands,
      showSearch,
    }),
    [filters, visible, setFilter, toggleBrand, resetFilters, applyBrand, showBrand, showAllBrands, showSearch],
  )

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}
