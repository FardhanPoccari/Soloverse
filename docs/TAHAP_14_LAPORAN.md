# Tahap 14 — Login Wajib (`ProtectedRoute`) & Desain Halaman Masuk SOLEVERSE

## 1. Ringkasan Perubahan
- Menambahkan komponen `src/components/ProtectedRoute.jsx` yang membaca status autentikasi dari `AuthContext` (`useAuth`).
- Melindungi seluruh rute internal di `src/App.jsx` (`/`, `/koleksi`, `/merek`, `/tentang-kami`, `/product/:id`, `/checkout`, `/order-success/:orderId`, `/akun`, dan `*`), sehingga hanya `/masuk`, `/daftar`, dan `/lupa-kata-sandi` yang dapat diakses tanpa login.
- Memperbarui `src/context/AuthContext.jsx` agar `logout()` menghapus sesi secara sinkron, menandai status `loggedOut`, serta menyinkronkan perubahan `storage` dan `pageshow` (bfcache).
- Memperbarui `src/pages/Login.jsx`, `src/pages/Register.jsx`, dan `src/pages/ForgotPassword.jsx`:
  - Redirect setelah login/pendaftaran kembali ke halaman tujuan sebelumnya (`location.state.from`) atau default ke beranda (`/`).
  - Desain halaman `/masuk` memakai tema gelap SOLEVERSE, aksen hijau lime, visual produk `heroPhoto` (`/images/hero/featured-sneaker.webp`), judul `SELAMAT DATANG DI SOLEVERSE.`, deskripsi, kontrol tampil/sembunyikan kata sandi, `Ingat Saya`, `Lupa Kata Sandi?`, dan tautan `Daftar sekarang.`.
  - Memuat `Login`, `Register`, dan `ForgotPassword` secara langsung di `src/App.jsx` agar pengalihan ke `/masuk` tampil seketika tanpa kedipan fallback.
- Memperbarui `src/components/SiteLayout.jsx`, `src/components/Navbar.jsx`, `src/components/AccountMenu.jsx`, dan `src/context/StoreContext.jsx` agar sebelum login hanya menampilkan navbar akses akun (`Masuk` / `Daftar Akun`) tanpa membocorkan menu internal, pencarian, keranjang, favorit, atau riwayat pesanan, serta mereset drawer saat keluar tanpa menghapus data keranjang, favorit, atau riwayat pesanan.

## 2. File yang Diubah dan Ditambahkan
- Baru: `src/components/ProtectedRoute.jsx`, `docs/TAHAP_14_LAPORAN.md`
- Diubah: `src/App.jsx`, `src/context/AuthContext.jsx`, `src/context/StoreContext.jsx`, `src/components/SiteLayout.jsx`, `src/components/Navbar.jsx`, `src/components/AccountMenu.jsx`, `src/pages/Login.jsx`, `src/pages/Register.jsx`, `src/pages/ForgotPassword.jsx`, `src/styles/account.css`

## 3. Hasil Pengujian Browser (`http://localhost:4173`, Desktop `1440×900` & HP `390×844`)
- **0 console error** selama seluruh pengujian.
- Skenario yang diuji dan lulus:
  1. Pengunjung baru membuka `/` → diarahkan ke `/masuk` (`SELAMAT DATANG DI SOLEVERSE.`, navbar publik hanya `SOLEVERSE`, `Masuk`, `Daftar Akun`).
  2. Akses langsung `/koleksi`, `/merek`, `/tentang-kami`, `/product/nike-air-force-1-07`, `/checkout`, `/order-success/SV-TEST`, `/akun` tanpa login → seluruhnya diarahkan ke `/masuk`.
  3. `/daftar` dan `/lupa-kata-sandi` dapat diakses tanpa login.
  4. Pendaftaran akun baru melalui `Daftar sekarang.` → otomatis masuk dan diarahkan ke beranda (`/`).
  5. Fitur lama (Hero 3D, GSAP, 12 produk, filter, detail produk, 3D viewer, favorit, keranjang) tetap berjalan normal, dan data favorit/keranjang tetap utuh setelah `Keluar`.
  6. Akses `/checkout` dan `/koleksi` sebelum login → setelah masuk diarahkan kembali ke halaman tujuan masing-masing; masuk langsung dari `/masuk` diarahkan ke `/`.
  7. Refresh halaman saat sudah login mempertahankan sesi sesuai `Ingat Saya` (`localStorage` persisten vs `sessionStorage` khusus tab aktif).
  8. Setelah `Keluar`, akses ulang halaman internal melalui tombol kembali browser (`goBack`) maupun URL langsung tetap tertahan di `/masuk` dengan pesan `"Kamu telah keluar dari akun."`.
  9. Tampilan HP (`390×844`) pada `/masuk`, `/`, dan menu mobile tampil rapi tanpa horizontal overflow.

## 4. Bug yang Ditemukan dan Diperbaiki Selama Pengujian
- **Race condition notifikasi & state redirect saat logout**: Saat `Keluar` ditekan dari halaman internal, `ProtectedRoute` sempat menimpa pesan logout dengan state `from` halaman sebelumnya. Diperbaiki dengan flag `loggedOut` pada `AuthContext` dan pemeriksaan eksplisit di `ProtectedRoute` serta pembersihan flag pada `Login`.
- **Kedipan layar kosong saat redirect ke `/masuk`**: Terjadi karena `Login`, `Register`, dan `ForgotPassword` sebelumnya dimuat lazy via `Suspense`. Diperbaiki dengan static import pada `src/App.jsx`.

## 5. Hasil Build & Catatan Keamanan
- `npm run build` berhasil (`check:assets`: 0 galat, `vite build`: 694 modul, `seo-postbuild`: 21 halaman statis).
- **Batasan autentikasi lokal**: Seluruh data akun dan sesi masih disimpan di browser (`localStorage` / `sessionStorage`) menggunakan hash lokal ringan untuk tahap pengembangan — **belum aman untuk produksi publik**. Autentikasi server-side, sesi terenkripsi/token, dan layanan email sungguhan (verifikasi & reset kata sandi) masih membutuhkan backend sebelum website dipublikasikan ke umum.
