import { useCallback } from "react"
import { useLocation, useNavigate } from "react-router"
import { scrollToSection } from "../utils/scroll.js"
import { isHomePath } from "../utils/routes.js"

// Pindah ke sebuah section beranda dari halaman mana pun.
// - Di beranda: gulir halus seperti biasa.
// - Di halaman lain (misalnya detail produk): kembali ke beranda lalu gulir (Home.jsx membaca state.scrollTo).
export function useGoSection() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return useCallback(
    (id) => {
      if (isHomePath(pathname)) return scrollToSection(id)
      navigate("/", { state: { scrollTo: id } })
      return true
    },
    [navigate, pathname],
  )
}
