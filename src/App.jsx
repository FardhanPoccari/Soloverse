import { Suspense, lazy } from "react"
import { BrowserRouter, Route, Routes } from "react-router"
import { AuthProvider } from "./context/AuthContext.jsx"
import { CatalogProvider } from "./context/CatalogContext.jsx"
import { StoreProvider } from "./context/StoreContext.jsx"
import ScrollManager from "./components/ScrollManager.jsx"
import SiteLayout from "./components/SiteLayout.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import Home from "./pages/Home.jsx"
import Login from "./pages/Login.jsx"
import Register from "./pages/Register.jsx"
import ForgotPassword from "./pages/ForgotPassword.jsx"
import NotFound from "./pages/NotFound.jsx"

// Halaman detail produk dimuat belakangan (lazy) supaya beranda tetap ringan.
const ProductDetail = lazy(() => import("./pages/ProductDetail.jsx"))
const Checkout = lazy(() => import("./pages/Checkout.jsx"))
const OrderSuccess = lazy(() => import("./pages/OrderSuccess.jsx"))
const Account = lazy(() => import("./pages/Account.jsx"))
const LegalPage = lazy(() => import("./pages/LegalPage.jsx"))
const pageFallback = <main id="main" className="pd-loading" aria-busy="true" />

// Rute publik (tanpa login, bisa dibaca Google dan pratinjau WhatsApp):
//   /                 beranda (hero, brand, katalog)
//   /koleksi, /merek, /tentang-kami
//   /product/:id      detail produk, misalnya /product/adidas-samba-og
//   /masuk, /daftar, /lupa-kata-sandi
//   /kebijakan-privasi, /syarat-ketentuan, /pengembalian
// Rute yang wajib login (dilindungi ProtectedRoute):
//   /checkout         checkout: informasi lalu review
//   /order-success/:orderId  konfirmasi pesanan + kirim WhatsApp
//   /akun             halaman akun pengguna
//   *                 halaman tidak ditemukan
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
      <StoreProvider>
      <CatalogProvider>
        <ScrollManager />
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/masuk" element={<Login />} />
            <Route path="/daftar" element={<Register />} />
            <Route path="/lupa-kata-sandi" element={<ForgotPassword />} />

            <Route path="/" element={<Home />} />
            <Route path="/koleksi" element={<Home section="collection" />} />
            <Route path="/merek" element={<Home section="brands" />} />
            <Route path="/tentang-kami" element={<Home section="about" />} />
            <Route
              path="/product/:id"
              element={
                <Suspense fallback={<main id="main" className="pd-loading" aria-busy="true" />}>
                  <ProductDetail />
                </Suspense>
              }
            />
            <Route path="/kebijakan-privasi" element={<Suspense fallback={pageFallback}><LegalPage slug="kebijakan-privasi" /></Suspense>} />
            <Route path="/syarat-ketentuan" element={<Suspense fallback={pageFallback}><LegalPage slug="syarat-ketentuan" /></Suspense>} />
            <Route path="/pengembalian" element={<Suspense fallback={pageFallback}><LegalPage slug="pengembalian" /></Suspense>} />

            <Route element={<ProtectedRoute />}>
              <Route path="/checkout" element={<Suspense fallback={pageFallback}><Checkout /></Suspense>} />
              <Route path="/order-success/:orderId" element={<Suspense fallback={pageFallback}><OrderSuccess /></Suspense>} />
              <Route path="/akun" element={<Suspense fallback={pageFallback}><Account /></Suspense>} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </CatalogProvider>
      </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
