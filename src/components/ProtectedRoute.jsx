import { Navigate, Outlet, useLocation } from "react-router"
import { useAuth } from "../hooks/useAuth.js"

const PUBLIC_PATHS = new Set(["/masuk", "/daftar", "/lupa-kata-sandi"])

// Pelindung rute internal menggunakan AuthContext:
// Pengunjung yang belum masuk diarahkan ke /masuk dengan menyimpan lokasi tujuan,
// kecuali saat baru saja melakukan logout eksplisit (tanpa menyimpan lokasi internal sebelumnya).
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loggedOut } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    if (loggedOut) {
      return <Navigate to="/masuk" replace state={{ notice: "Kamu telah keluar dari akun." }} />
    }
    const rawFrom = `${location.pathname}${location.search}${location.hash}`
    const from = PUBLIC_PATHS.has(location.pathname) ? "/" : rawFrom
    return (
      <Navigate
        to="/masuk"
        replace
        state={{
          from,
          scrollTo: location.state?.scrollTo ?? null,
        }}
      />
    )
  }

  return children ?? <Outlet />
}
