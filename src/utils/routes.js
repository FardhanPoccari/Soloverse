// Rute yang menampilkan beranda (hero, merek, koleksi, tentang kami). Masing-masing punya alamat sendiri
// supaya bisa punya judul dan deskripsi SEO sendiri, lalu otomatis menggulir ke bagiannya.
export const HOME_SECTION_PATHS = { "/koleksi": "collection", "/merek": "brands", "/tentang-kami": "about" }
export const isHomePath = (pathname) => {
  const p = pathname.replace(/\/+$/, "") || "/"
  return p === "/" || p in HOME_SECTION_PATHS
}
