// Scroll halus ke sebuah section berdasarkan id, lalu perbarui alamat (#id).
// Jarak dari atas diatur lewat CSS (scroll-margin-top) agar tidak tertutup navbar.
export function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return false
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
  history.replaceState(null, "", id === "home" ? window.location.pathname : `#${id}`)
  return true
}
