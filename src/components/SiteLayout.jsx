import { Outlet } from "react-router"
import { useAuth } from "../hooks/useAuth.js"
import Navbar from "./Navbar.jsx"
import Footer from "./Footer.jsx"
import CartDrawer from "./CartDrawer.jsx"
import OrdersDrawer from "./OrdersDrawer.jsx"
import CartToast from "./CartToast.jsx"
import WishlistDrawer from "./WishlistDrawer.jsx"

// Kerangka semua halaman: navbar di atas, footer di bawah. Navbar tidak dimuat ulang saat pindah halaman.
// Panel keranjang, favorit, dan riwayat pesanan hanya dipasang ketika pengguna sudah login.
export default function SiteLayout() {
  const { isAuthenticated } = useAuth()
  return (
    <>
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      <Navbar />
      <Outlet />
      <Footer />
      {isAuthenticated && (
        <>
          <WishlistDrawer />
          <CartDrawer />
          <OrdersDrawer />
          <CartToast />
        </>
      )}
    </>
  )
}
