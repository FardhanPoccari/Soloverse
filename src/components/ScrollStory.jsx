import { useRef } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion.js"

gsap.registerPlugin(useGSAP, ScrollTrigger)

// Teks cerita "MORE THAN JUST SNEAKERS." sebagai section biasa.
// Dipakai Hero.jsx hanya saat adegan sinematik tidak aktif (gerak minimal atau tanpa WebGL).
// Pada mode sinematik, teks yang sama tampil sebagai caption adegan 2 di dalam hero.
export default function ScrollStory() {
  const root = useRef(null)
  const reduceMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (reduceMotion) return
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: root.current, start: "top 78%", once: true },
      })
      tl.from(".story__rule", { scaleX: 0, transformOrigin: "0% 50%", duration: 0.9 })
        .from(".story__word", { yPercent: 110, duration: 0.9, stagger: 0.08 }, "-=0.5")
        .from(".section__lead", { y: 16, opacity: 0, duration: 0.7 }, "-=0.5")
    },
    { scope: root, dependencies: [reduceMotion] },
  )

  const words = "LEBIH DARI SEKADAR SEPATU.".split(" ")

  return (
    <section id="story" ref={root} className="section story" aria-labelledby="story-title">
      <div className="story__rule" aria-hidden="true" />
      <h2 id="story-title" className="section__title">
        <span className="visually-hidden">LEBIH DARI SEKADAR SEPATU.</span>
        {words.map((w, i) => (
          <span key={i} aria-hidden="true">
            <span className="story__mask">
              <span className="story__word">{w}</span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </h2>
      <p className="section__lead">
        Kenali detail desain, karakter, dan model sepatu sneakers pilihan sebelum menentukan pilihanmu.
      </p>
    </section>
  )
}
