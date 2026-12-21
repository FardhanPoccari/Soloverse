import { useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { useAuth } from "../hooks/useAuth.js"
import { useDrawer } from "../hooks/useStore.js"
import { useOrders } from "../hooks/useOrders.js"
import { useWishlist } from "../hooks/useWishlist.js"
import { storeConfig } from "../data/storeConfig.js"
import { HeartIcon, LogOutIcon, ReceiptIcon, ShieldCheckIcon, UserIcon } from "./Icons.jsx"

// Menu akun pengguna di navbar: menampilkan tombol Masuk/Daftar saat keluar, dan menu Akun Saya saat masuk.
export default function AccountMenu() {
  const { user, isAuthenticated, logout } = useAuth()
  const { openDrawer } = useDrawer()
  const orders = useOrders()
  const wishlist = useWishlist()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Tutup dropdown otomatis saat rute berubah.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // Tutup saat klik di luar atau tekan Esc.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate("/masuk", { replace: true, state: { notice: "Kamu telah keluar dari akun." } })
  }

  return (
    <div className="amenu" ref={wrapRef}>
      <button
        type="button"
        className={`icon-btn amenu__trigger${isAuthenticated ? " is-authed" : ""}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={isAuthenticated ? `Menu akun ${user.name}` : "Menu akun pengguna"}
      >
        <UserIcon />
        {isAuthenticated && storeConfig.emailVerificationEnabled && <span className={`amenu__dot${user.verified ? " is-ok" : ""}`} aria-hidden="true" />}
      </button>

      {open && (
        <div className="amenu__pop" role="menu" aria-label="Menu akun pengguna">
          {isAuthenticated ? (
            <>
              <div className="amenu__head">
                <p className="amenu__name">{user.name}</p>
                <p className="amenu__email">{user.email}</p>
                {storeConfig.emailVerificationEnabled && (
                  <span className={`amenu__status${user.verified ? " is-ok" : ""}`}>
                    {user.verified ? (
                      <>
                        <ShieldCheckIcon /> Terverifikasi
                      </>
                    ) : (
                      "Belum verifikasi email"
                    )}
                  </span>
                )}
              </div>
              <div className="amenu__list">
                <Link className="amenu__item" to="/akun" role="menuitem" onClick={() => setOpen(false)}>
                  <UserIcon /> Akun Saya
                </Link>
                <Link className="amenu__item" to="/akun#ubah-profil" role="menuitem" onClick={() => setOpen(false)}>
                  Ubah Profil
                </Link>
                <button
                  type="button"
                  className="amenu__item"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false)
                    openDrawer("wishlist")
                  }}
                >
                  <HeartIcon /> Favorit ({wishlist.count})
                </button>
                <button
                  type="button"
                  className="amenu__item"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false)
                    openDrawer("orders")
                  }}
                >
                  <ReceiptIcon /> Riwayat Pesanan ({orders.count})
                </button>
                <button type="button" className="amenu__item amenu__item--danger" role="menuitem" onClick={handleLogout}>
                  <LogOutIcon /> Keluar
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="amenu__head">
                <p className="amenu__name">Akun SOLEVERSE</p>
                <p className="amenu__email">Masuk untuk menyimpan profil pengiriman secara lokal di browser.</p>
              </div>
              <div className="amenu__list">
                <Link className="amenu__item amenu__item--primary" to="/masuk" role="menuitem" onClick={() => setOpen(false)}>
                  Masuk
                </Link>
                <Link className="amenu__item" to="/daftar" role="menuitem" onClick={() => setOpen(false)}>
                  Daftar Akun
                </Link>
                <Link className="amenu__item" to="/lupa-kata-sandi" role="menuitem" onClick={() => setOpen(false)}>
                  Lupa Kata Sandi?
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
