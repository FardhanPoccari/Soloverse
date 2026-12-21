import { useRef } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import FilterBar from "../components/FilterBar.jsx"
import ProductGrid from "../components/ProductGrid.jsx"
import { useCatalog } from "../hooks/useCatalog.js"
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion.js"

gsap.registerPlugin(useGSAP, ScrollTrigger)

// Section katalog (#collection) di beranda: filter dan grid terhubung lewat CatalogProvider.
export default function Collection() {
  const { products, filters, visible, setFilter, resetFilters } = useCatalog()
  const root = useRef(null)
  const reduceMotion = usePrefersReducedMotion()

  // Scene 7: judul dan filter muncul halus, lalu kartu produk bertahap.
  // Animasi hanya menyentuh kartu yang ada saat pertama kali masuk layar. Setelah itu filter dan
  // urutan bebas berubah tanpa ada kartu yang tertahan tersembunyi. Semua filter Tahap 4 tidak diubah.
  useGSAP(
    () => {
      if (reduceMotion) return
      const head = gsap.utils.toArray(".section__title, .section__lead, .filters")
      gsap.set(head, { opacity: 0, y: 30 })
      gsap.to(head, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: { trigger: root.current, start: "top 82%", once: true },
      })

      const grid = root.current.querySelector(".grid")
      if (!grid) return
      gsap.set(grid, { autoAlpha: 0 })
      ScrollTrigger.create({
        trigger: grid,
        // 98%, bukan lebih kecil: di layar pendek (tinggi sekitar 640px) bagian atas grid berada di bawah
        // garis 88% saat menu Collection menggulir ke judul, sehingga grid tertahan tersembunyi.
        start: "top 98%",
        once: true,
        onEnter: () => {
          const cards = gsap.utils.toArray(".grid .card", root.current).slice(0, 12)
          gsap.set(grid, { autoAlpha: 1 })
          gsap.fromTo(
            cards,
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: "power3.out", clearProps: "opacity,transform" },
          )
        },
      })
    },
    { scope: root, dependencies: [reduceMotion] },
  )

  return (
    <section id="collection" ref={root} className="section collection" aria-labelledby="collection-title">
      <h2 id="collection-title" className="section__title">
        KOLEKSI SNEAKERS PILIHAN.
      </h2>
      <p className="section__lead">
        Jelajahi koleksi sneakers terbaru dengan beragam model sepatu kasual dan olahraga dari enam merek pilihan. Harga bertanda DEMO adalah angka contoh, bukan harga resmi.
      </p>

      <FilterBar
        filters={filters}
        count={visible.length}
        total={products.length}
        onChange={setFilter}
        onReset={resetFilters}
      />
      <ProductGrid products={visible} onReset={resetFilters} />
    </section>
  )
}
