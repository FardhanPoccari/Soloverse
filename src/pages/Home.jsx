import { useEffect } from "react"
import { useLocation } from "react-router"
import { siteConfig } from "../data/siteConfig.js"
import Hero from "../components/Hero.jsx"
import BrandShowcase from "../components/BrandShowcase.jsx"
import Collection from "./Collection.jsx"
import AboutContact from "../components/AboutContact.jsx"
import { scrollToSection } from "../utils/scroll.js"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"
import { HOME_SEO, SECTION_SEO, homeJsonLd } from "../data/seoPages.js"

// Susunan beranda: id setiap section dipakai oleh menu navigasi.
// Navbar dan footer ada di SiteLayout.
// section: bagian yang dibuka langsung lewat alamatnya (/koleksi, /merek, /tentang-kami). Kosong untuk "/".
export default function Home({ section = null }) {
  const { state } = useLocation()
  const seo = section ? SECTION_SEO[section] : HOME_SEO
  useDocumentTitle(seo.title, seo.description, {
    path: seo.path,
    image: siteConfig.ogImagePath,
    jsonLd: section ? null : homeJsonLd(),
  })

  // Datang dari halaman lain (misalnya tombol "Kembali ke katalog"): gulir ke section tujuan.
  useEffect(() => {
    const id = state?.scrollTo ?? section
    if (!id) return
    let frame2
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => scrollToSection(id))
    })
    return () => {
      cancelAnimationFrame(frame1)
      cancelAnimationFrame(frame2)
    }
  }, [state, section])

  return (
    <main id="main">
      <Hero />

      <BrandShowcase />
      <Collection />

      <section id="about" className="section about" aria-labelledby="about-title">
        <div className="about__inner">
          <p className="about__eyebrow">TENTANG SOLEVERSE</p>
          <h2 id="about-title" className="section__title">
            Tentang Kami
          </h2>
          <p className="section__lead">
            SOLEVERSE hadir sebagai ruang untuk menjelajahi berbagai model sepatu sneakers — dari sepatu kasual harian hingga siluet olahraga — dengan desain dan karakter yang beragam.
          </p>
          <p className="section__lead">
            SOLEVERSE adalah toko sneakers independen. Harga, ukuran, dan stok yang tampil masih berupa data simulasi
            (DEMO) dan akan dikonfirmasi admin saat pesanan dikirim.
          </p>
          <AboutContact />
        </div>
      </section>
    </main>
  )
}
