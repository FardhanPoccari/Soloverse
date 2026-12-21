import { useEffect, useLayoutEffect, useRef } from "react"
import { useLocation, useNavigationType } from "react-router"
import { isHomePath } from "../utils/routes.js"

// Mengatur posisi scroll saat berpindah halaman:
// - Halaman baru (klik link)         : mulai dari atas, kecuali tujuan section (state.scrollTo) atau #hash.
// - Tombol back/forward browser      : beranda kembali ke posisi terakhir, jadi pengunjung
//                                      tiba di kartu produk yang tadi dibuka.
export default function ScrollManager() {
  const { pathname, state, hash } = useLocation()
  const navType = useNavigationType()
  const homeY = useRef(0)

  // Catat posisi scroll beranda. Dibaca dari window.location (sudah berubah sebelum layar diganti),
  // jadi scroll "loncat ke atas" akibat pergantian halaman tidak ikut tercatat.
  useEffect(() => {
    const onScroll = () => {
      if (isHomePath(window.location.pathname)) homeY.current = window.scrollY
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useLayoutEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual"
    const jump = (y) => window.scrollTo({ top: y, left: 0, behavior: "instant" })

    if (navType === "POP") {
      jump(isHomePath(pathname) ? homeY.current : 0)
      return
    }
    if (state?.scrollTo || hash) return // Home.jsx / browser yang menggulir ke tujuan
    jump(0)
  }, [pathname, navType, state, hash])

  return null
}
