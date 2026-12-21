import { useRef } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { brands } from "../data/brands.js"
import { useCatalog } from "../hooks/useCatalog.js"
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion.js"

gsap.registerPlugin(useGSAP, ScrollTrigger)

// Enam brand sebagai tombol pilihan. Hanya nama brand (tanpa logo) dan model yang
// memang ada di katalog. Memilih brand memfilter katalog dan menggulir ke sana.
export default function BrandShowcase() {
  const { products, filters, showBrand, showAllBrands } = useCatalog()
  const root = useRef(null)
  const reduceMotion = usePrefersReducedMotion()

  // Scene 6: judul, lalu enam brand muncul bertahap (stagger) saat section masuk layar.
  // Hanya dijalankan sekali; properti inline dibersihkan agar hover dan fokus tombol normal.
  useGSAP(
    () => {
      if (reduceMotion) return
      const head = gsap.utils.toArray(".section__title, .section__lead")
      const tiles = gsap.utils.toArray(".brandgrid li")
      const more = root.current.querySelector(".brands__all")
      const items = [...head, ...tiles, more].filter(Boolean)
      gsap.set(items, { opacity: 0, y: 36 })
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: root.current, start: "top 88%", once: true },
      })
      tl.to(head, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, clearProps: "opacity,transform" })
        .to(tiles, { opacity: 1, y: 0, duration: 0.7, stagger: 0.09, clearProps: "opacity,transform" }, "-=0.45")
      if (more) tl.to(more, { opacity: 1, y: 0, duration: 0.6, clearProps: "opacity,transform" }, "-=0.3")
    },
    { scope: root, dependencies: [reduceMotion] },
  )

  return (
    <section id="brands" ref={root} className="section brands" aria-labelledby="brands-title">
      <h2 id="brands-title" className="section__title">
        ENAM MEREK. SATU TEMPAT.
      </h2>
      <p className="section__lead">
        Pilih salah satu dari enam merek — Nike, Adidas, New Balance, Puma, ASICS, dan Converse — untuk melihat model sepatu sneakers yang tersedia.
      </p>

      <ul className="brandgrid">
        {brands.map((b) => {
          const models = products.filter((p) => p.brandId === b.id)
          const selected = filters.brand === b.id
          return (
            <li key={b.id}>
              <button
                type="button"
                className={`brandtile${selected ? " is-selected" : ""}`}
                aria-pressed={selected}
                onClick={() => showBrand(b.id)}
              >
                <span className="brandtile__name">{b.name}</span>
                <span className="brandtile__models">
                  {models.map((m) => (
                    <span key={m.id}>{m.model}</span>
                  ))}
                </span>
                <span className="brandtile__status">{selected ? "Sedang dipilih" : `${models.length} model`}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <button type="button" className="btn btn--ghost brands__all" onClick={showAllBrands}>
        Tampilkan semua merek
      </button>
    </section>
  )
}
