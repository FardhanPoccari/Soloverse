import { useEffect } from "react"
import { applySeo } from "../utils/seo.js"
import { HOME_SEO } from "../data/seoPages.js"

export const DEFAULT_TITLE = HOME_SEO.title

// Mengatur judul tab dan seluruh meta SEO halaman yang sedang dibuka.
// Pemakaian lama tetap berlaku: useDocumentTitle(judul, deskripsi). Opsi tambahan:
//   { path, image, jsonLd, noindex }
// Setiap halaman memanggil hook ini, dan setiap panggilan menulis ulang semua tag (lihat utils/seo.js).
export function useDocumentTitle(title, description, options = {}) {
  const { path, image, jsonLd, noindex } = options
  const ldKey = jsonLd ? JSON.stringify(jsonLd) : ""
  useEffect(() => {
    applySeo({ title, description, path, image, noindex, jsonLd: ldKey ? JSON.parse(ldKey) : null })
  }, [title, description, path, image, noindex, ldKey])
}
