import { useContext } from "react"
import { CatalogContext } from "../context/CatalogContext.jsx"

// Akses ke state katalog. Harus dipakai di dalam <CatalogProvider>.
export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error("useCatalog harus dipakai di dalam CatalogProvider")
  return ctx
}
