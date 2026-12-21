import { useEffect, useState } from "react"
import { isHomePath } from "../utils/routes.js"
import { Link, useLocation, useNavigate } from "react-router"
import { navLinks } from "../data/navigation.js"
import { useAuth } from "../hooks/useAuth.js"
import { useCart } from "../hooks/useCart.js"
import { useWishlist } from "../hooks/useWishlist.js"
import { useOrders } from "../hooks/useOrders.js"
import { useDrawer } from "../hooks/useStore.js"
import { useGoSection } from "../hooks/useGoSection.js"
import { BagIcon, HeartIcon, ReceiptIcon, SearchIcon } from "./Icons.jsx"
import AccountMenu from "./AccountMenu.jsx"
import SearchOverlay from "./SearchOverlay.jsx"

const AUTH_PATHS = ["/masuk", "/daftar", "/lupa-kata-sandi"]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState("home")
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const goSection = useGoSection()
  const onHome = isHomePath(pathname)
  const [searchOpen, setSearchOpen] = useState(false)
  const { openDrawer } = useDrawer()
  const { user, isAuthenticated, logout } = useAuth()
  const cart = useCart()
  const wishlist = useWishlist()
  const orders = useOrders()
  const cartCount = cart.count // total quantity, bukan jumlah baris
  const wishCount = wishlist.count

  // Navbar berubah gelap setelah halaman di-scroll.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Tandai menu sesuai section yang sedang terlihat (hanya di beranda).
  useEffect(() => {
    if (!onHome) {
      setActive(null)
      return
    }
    setActive("home")
    const els = navLinks.map((l) => document.getElementById(l.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: "-45% 0px -50% 0px" },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [onHome])

  // Tutup menu mobile & pencarian bila pengguna keluar dari akun.
  useEffect(() => {
    if (!isAuthenticated) {
      setMenuOpen(false)
      setSearchOpen(false)
    }
  }, [isAuthenticated])

  // Menu mobile: Esc menutup, layar lebar menutup, scroll halaman dikunci saat terbuka.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false)
    const mql = window.matchMedia("(min-width: 861px)")
    const onWide = () => mql.matches && setMenuOpen(false)
    window.addEventListener("keydown", onKey)
    mql.addEventListener("change", onWide)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      mql.removeEventListener("change", onWide)
      document.body.style.overflow = ""
    }
  }, [menuOpen])

  const go = (id) => (e) => {
    e.preventDefault()
    setMenuOpen(false)
    goSection(id)
  }

  if (!isAuthenticated && AUTH_PATHS.includes(pathname)) {
    return (
      <header className="nav is-scrolled">
        <div className="nav__bar">
          <Link className="nav__logo" to="/masuk" aria-label="SOLEVERSE, halaman masuk">
            SOLEVERSE
          </Link>
          <nav className="nav__auth-links" aria-label="Akses akun">
            <Link
              className={`nav__auth-link${pathname === "/masuk" ? " is-active" : ""}`}
              to="/masuk"
              aria-current={pathname === "/masuk" ? "page" : undefined}
            >
              Masuk
            </Link>
            <Link
              className={`btn btn--primary btn--small${pathname === "/daftar" ? " is-active" : ""}`}
              to="/daftar"
              aria-current={pathname === "/daftar" ? "page" : undefined}
            >
              Daftar Akun
            </Link>
          </nav>
        </div>
      </header>
    )
  }

  return (
    <>
      <header className={`nav${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-open" : ""}`}>
        <div className="nav__bar">
          <a className="nav__logo" href="#home" onClick={go("home")} aria-label="SOLEVERSE, kembali ke beranda">
            SOLEVERSE
          </a>

          <nav className="nav__links" aria-label="Menu utama">
            {navLinks.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={go(l.id)}
                aria-current={active === l.id ? "location" : undefined}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="nav__actions">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Cari sneakers">
              <SearchIcon />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => openDrawer("wishlist")}
              aria-label={`Favorit, ${wishCount} produk`}
            >
              <HeartIcon />
              {wishCount > 0 && <span className="badge">{wishCount}</span>}
            </button>
            <button
              type="button"
              className="icon-btn nav__orders"
              onClick={() => openDrawer("orders")}
              aria-label={`Pesanan saya, ${orders.count} pesanan`}
            >
              <ReceiptIcon />
              {orders.count > 0 && <span className="badge">{orders.count}</span>}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => openDrawer("cart")}
              aria-label={`Keranjang, ${cartCount} barang`}
            >
              <BagIcon />
              {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </button>
            <AccountMenu />
            <button
              type="button"
              className="nav__burger"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        <nav id="mobile-menu" className="nav__mobile" aria-label="Menu utama (ponsel)" inert={!menuOpen}>
          {navLinks.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={go(l.id)}>
              {l.label}
            </a>
          ))}
          <button
            type="button"
            className="nav__mobile-orders"
            onClick={() => {
              setMenuOpen(false)
              openDrawer("orders")
            }}
          >
            Riwayat Pesanan{orders.count > 0 ? ` (${orders.count})` : ""}
          </button>
          <div className="nav__mobile-account">
            {isAuthenticated ? (
              <div className="nav__mobile-sub">
                <Link className="btn btn--primary" to="/akun" onClick={() => setMenuOpen(false)}>
                  Akun Saya ({user.name.split(" ")[0]})
                </Link>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => {
                    logout()
                    setMenuOpen(false)
                    navigate("/masuk", { replace: true, state: { notice: "Kamu telah keluar dari akun." } })
                  }}
                >
                  Keluar
                </button>
              </div>
            ) : (
              <div className="nav__mobile-sub">
                <Link className="btn btn--primary" to="/masuk" onClick={() => setMenuOpen(false)}>
                  Masuk
                </Link>
                <Link className="btn btn--ghost" to="/daftar" onClick={() => setMenuOpen(false)}>
                  Daftar Akun
                </Link>
              </div>
            )}
          </div>
        </nav>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
