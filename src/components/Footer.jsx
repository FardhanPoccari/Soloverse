import { Link } from "react-router"
import { brands } from "../data/brands.js"

export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer__logo">SOLEVERSE</p>
      <p className="footer__note">
        SOLEVERSE adalah toko sneakers independen. Kami bukan situs resmi dan tidak berafiliasi
        dengan {brands.map((b) => b.name).join(", ")}. Nama merek hanya dipakai untuk
        menyebut produk yang dijual.
      </p>
      <p className="footer__note">Harga dan stok yang tampil masih berupa data simulasi (DEMO).</p>
      <nav className="footer__links" aria-label="Informasi hukum">
        <Link to="/kebijakan-privasi">Kebijakan Privasi</Link>
        <Link to="/syarat-ketentuan">Syarat &amp; Ketentuan</Link>
        <Link to="/pengembalian">Pengembalian</Link>
      </nav>
    </footer>
  )
}
