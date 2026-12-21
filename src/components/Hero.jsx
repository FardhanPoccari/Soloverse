import { Component, Suspense, lazy, useEffect, useRef, useState } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { heroPhoto } from "../data/productPhotos.js"
import { resolveHeroModel } from "../data/modelRegistry.js"
import { isWebGLAvailable } from "../three/webgl.js"
import { SCENE_TIMES, detailCaptions, detailNote, detailNoteGlb, heroScenes } from "../data/heroScenes.js"
import { useMediaQuery } from "../hooks/useMediaQuery.js"
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion.js"
import { scrollToSection } from "../utils/scroll.js"
import { Placeholder } from "./ProductImage.jsx"
import ScrollStory from "./ScrollStory.jsx"

gsap.registerPlugin(useGSAP, ScrollTrigger)

// MODE HERO
//   "photo": foto produk beresolusi apa adanya (floating + parallax + reveal). Dipakai selama GLB belum ada.
//   "glb"  : model 3D asli dari modelRegistry.js (drag + kamera mengikuti scroll). Three.js dimuat belakangan (lazy).
// Jika GLB gagal dimuat atau WebGL tidak ada, otomatis kembali ke mode foto. Foto tidak pernah disebut 3D.
const HeroModelCanvas = lazy(() => import("../three/HeroModelCanvas.jsx"))
const HERO_GLB = resolveHeroModel()

class GlbBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.warn("Model 3D hero gagal dimuat, memakai foto.", error)
    this.props.onFail?.()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const HEADLINE = ["TEMUKAN", "SNEAKERS", "PILIHANMU."]

// Susunan layer di dalam hero (dari belakang ke depan):
//   1. .hero__glows   latar dan cahaya
//   2. .hero__stage   kartu FOTO produk (Nike Air Force 1 '07). Ini foto, bukan model 3D.
//   3. .hero__content / .cine__caps   headline dan teks adegan
//   4. .hero__tools   keterangan foto
//
// Kartu foto dibuat dari beberapa lapis elemen supaya tiap animasi punya "pemiliknya" sendiri
// dan transform-nya tidak saling menimpa:
//   .hero__photo   scroll sinematik (geser, skala, putar, opacity)
//   .hero__enter   animasi masuk
//   .hero__float   melayang pelan
//   .hero__tilt    parallax mouse
//
// Scroll sinematik: .cine adalah wrapper tinggi; .hero di dalamnya position: sticky (CSS, bukan pin GSAP),
// jadi halaman tetap menggulir normal. Satu timeline GSAP (scrub) terhubung ke posisi scroll wrapper.
export default function Hero() {
  const track = useRef(null)
  const root = useRef(null)
  const glow = useRef(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [visible, setVisible] = useState(true)
  const [photoFailed, setPhotoFailed] = useState(false)
  const [glbFailed, setGlbFailed] = useState(false)
  const [webgl] = useState(() => HERO_GLB !== null && isWebGLAvailable())
  const glbMode = Boolean(HERO_GLB) && webgl && !glbFailed
  const progress = useRef(0)
  const glbApi = useRef(null)
  const [autoOn, setAutoOn] = useState(true)
  const reduceMotion = usePrefersReducedMotion()
  const coarse = useMediaQuery("(pointer: coarse)")
  // Adegan sinematik aktif kecuali pengunjung meminta gerak minimal. Tidak lagi bergantung pada WebGL.
  const cinematic = !reduceMotion

  // Animasi masuk: headline terbuka per baris, kartu foto masuk dengan sedikit putaran, lalu teks dan tombol.
  useGSAP(
    () => {
      if (reduceMotion) return
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } })
      tl.from(".hero__glows", { opacity: 0, scale: 0.8, duration: 2.2, ease: "power2.out" }, 0)
        .from(".hero__line > span", { yPercent: 118, rotate: 3, transformOrigin: "0% 100%", duration: 1.15, stagger: 0.12 }, 0.1)
        .from(".hero__enter", { opacity: 0, y: 70, scale: 0.88, rotate: -5, duration: 1.6, ease: "expo.out" }, 0.25)
        .from(".hero__sub", { y: 18, opacity: 0, duration: 0.8 }, "-=1.0")
        .from(".hero__cta > *", { y: 18, opacity: 0, duration: 0.7, stagger: 0.1 }, "-=0.55")
        .from(".hero__tools", { y: 12, opacity: 0, duration: 0.8 }, "-=0.5")
      // Petunjuk scroll hanya ada pada mode sinematik; tanpa guard GSAP memberi peringatan "target not found".
      if (track.current.querySelector(".hero__hint")) tl.from(".hero__hint", { opacity: 0, duration: 0.8 }, "-=0.3")
    },
    { scope: track, dependencies: [reduceMotion] },
  )

  // Melayang pelan (naik-turun dan miring sedikit). Dijeda saat hero tidak terlihat agar hemat baterai.
  useGSAP(
    () => {
      if (reduceMotion) return
      const float = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut" }, paused: !visible })
      float.fromTo(".hero__float", { y: -9, rotate: -0.8 }, { y: 9, rotate: 0.8, duration: 3.4 })
      return () => float.kill()
    },
    { scope: track, dependencies: [reduceMotion, visible] },
  )

  // Timeline scroll sinematik (scene 1 sampai 5). Scene 6 dan 7 ada di BrandShowcase dan Collection.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      const setup = (mode) => {
        const poses = heroScenes[mode]
        const photo = ".hero__photo"
        // Pose awal sesuai ukuran layar (berlaku juga untuk tampilan statis).
        gsap.set(photo, { x: 0, y: 0, scale: poses.hero.scale, rotation: poses.hero.rotate, opacity: poses.hero.opacity })
        if (!cinematic) return

        const T = SCENE_TIMES
        const span = ([a, b]) => b - a
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          // invalidateOnRefresh: nilai x/y (fungsi) dihitung ulang saat ukuran layar berubah.
          scrollTrigger: { trigger: track.current, start: "top top", end: "bottom bottom", scrub: 0.9, invalidateOnRefresh: true },
        })
        // Posisi dasar kartu (tanpa transform) dari layout CSS, dipakai untuk menghitung geseran ke titik tengah pose.
        const base = () => {
          const el = track.current.querySelector(".hero__photo")
          return { cx: el.offsetLeft + el.offsetWidth / 2, cy: el.offsetTop + el.offsetHeight / 2 }
        }
        // Batasi kartu agar SELALU berada di dalam layar (di bawah navbar) pada semua ukuran jendela.
        // Skala dikecilkan bila perlu, titik tengah digeser masuk. Dihitung ulang saat ukuran layar berubah.
        const NAV = 76
        const GAP = 14
        const place = (pose) => {
          const el = track.current.querySelector(".hero__photo")
          const w = el.offsetWidth
          const h = el.offsetHeight
          const vw = window.innerWidth
          const vh = window.innerHeight
          const s = Math.min(pose.scale, (vw - 2 * GAP) / w, (vh - NAV - GAP) / h)
          const hw = (w * s) / 2
          const hh = (h * s) / 2
          const cx = Math.min(Math.max(pose.cx * vw, hw + GAP), vw - hw - GAP)
          const cy = Math.min(Math.max(pose.cy * vh, NAV + hh), vh - hh - GAP)
          return { s, x: cx - base().cx, y: cy - base().cy }
        }
        const move = (key, pose) =>
          tl.to(
            photo,
            {
              x: () => place(pose).x,
              y: () => place(pose).y,
              scale: () => place(pose).s,
              rotation: pose.rotate,
              opacity: pose.opacity,
              duration: span(T[key]),
              ease: "power2.inOut",
            },
            T[key][0],
          )

        // Foto: geser, skala, putar, opacity
        move("focus", poses.focus)
        move("close", poses.close)
        move("upper", poses.upper)
        move("midsole", poses.midsole)
        move("outsole", poses.outsole)
        move("away", poses.away)

        // Scene 1 -> 2: headline bergerak naik dan memudar, keterangan hilang.
        tl.to(".hero__hint", { autoAlpha: 0, duration: 0.03 }, 0)
          .to(".hero__content", { yPercent: -30, duration: 0.15, ease: "power2.in" }, T.focus[0])
          .to(".hero__content", { autoAlpha: 0, duration: 0.09, ease: "power1.in" }, T.focus[0] + 0.05)
          .to(".hero__tools", { autoAlpha: 0, duration: 0.05 }, T.focus[0])

        // Cahaya: lime -> coral di adegan dekat, kembali ke lime saat foto menjauh.
        tl.to(".hero__glow--a", { xPercent: -40, opacity: 0.25, duration: span(T.focus) }, T.focus[0])
          .to(".hero__glow--b", { xPercent: -40, opacity: 1, duration: span(T.close) }, T.focus[0] + 0.04)
          .to(".hero__glow--b", { opacity: 0, xPercent: 0, duration: span(T.away) * 0.8 }, T.away[0])
          .to(".hero__glow--a", { xPercent: 0, opacity: 1, duration: span(T.away) }, T.away[0])

        // Caption scene 2 (teks cerita) dan scene 4 (tiga beat), muncul bertahap.
        tl.fromTo(".cap--story", { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.05 }, T.focus[0] + 0.07).to(
          ".cap--story",
          { autoAlpha: 0, y: -18, duration: 0.04 },
          T.close[1] - 0.02,
        )
        detailCaptions.forEach((d, i) => {
          tl.fromTo(`.cap--d${i}`, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.04 }, d.at[0]).to(
            `.cap--d${i}`,
            { autoAlpha: 0, y: -14, duration: 0.03 },
            d.at[1],
          )
        })

        // Pastikan panjang timeline tepat 1 (sama dengan 100% scroll wrapper).
        tl.to({}, { duration: 0.001 }, 0.999)
      }

      mm.add("(min-width: 861px)", () => setup("wide"))
      mm.add("(max-width: 860px)", () => setup("narrow"))
      return () => mm.revert()
    },
    { scope: track, dependencies: [cinematic, glbMode] },
  )

  // Parallax mouse: foto bergeser dan miring sedikit; cahaya latar bergeser berlawanan (kecil, tidak berlebihan).
  useGSAP(
    () => {
      if (reduceMotion || coarse) return
      const glowX = gsap.quickTo(glow.current, "x", { duration: 1.2, ease: "power3.out" })
      const glowY = gsap.quickTo(glow.current, "y", { duration: 1.2, ease: "power3.out" })
      const tiltX = gsap.quickTo(".hero__tilt", "x", { duration: 1, ease: "power3.out" })
      const tiltY = gsap.quickTo(".hero__tilt", "y", { duration: 1, ease: "power3.out" })
      const tiltR = gsap.quickTo(".hero__tilt", "rotation", { duration: 1.2, ease: "power3.out" })
      const onMove = (e) => {
        const r = root.current.getBoundingClientRect()
        const x = ((e.clientX - r.left) / r.width) * 2 - 1
        const y = ((e.clientY - r.top) / r.height) * 2 - 1
        pointer.current = { x, y }
        glowX(x * -40)
        glowY(y * -30)
        tiltX(x * 16)
        tiltY(y * 12)
        tiltR(x * 1.6)
      }
      const onLeave = () => {
        glowX(0)
        glowY(0)
        tiltX(0)
        tiltY(0)
        tiltR(0)
      }
      const el = root.current
      el.addEventListener("pointermove", onMove)
      el.addEventListener("pointerleave", onLeave)
      return () => {
        el.removeEventListener("pointermove", onMove)
        el.removeEventListener("pointerleave", onLeave)
      }
    },
    { scope: track, dependencies: [reduceMotion, coarse] },
  )

  // Progres scroll wrapper hero untuk kamera mode GLB.
  useEffect(() => {
    if (!glbMode) return
    const st = ScrollTrigger.create({
      trigger: track.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => (progress.current = self.progress),
    })
    return () => st.kill()
  }, [glbMode])

  // Jeda animasi melayang saat hero keluar dari layar.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  const go = (id) => (e) => {
    e.preventDefault()
    scrollToSection(id)
  }

  return (
    <>
      {/* id="home" ada di wrapper (bukan di hero yang sticky) agar menu Home selalu menggulir ke paling atas. */}
      <div id="home" className={`cine${cinematic ? " cine--on" : ""}`} ref={track}>
        <section className="hero" ref={root} aria-labelledby="hero-title">
          {/* LAYER 1: latar dan cahaya */}
          <div className="hero__glows" ref={glow} aria-hidden="true">
            <div className="hero__glow hero__glow--a" />
            <div className="hero__glow hero__glow--b" />
          </div>

          {/* LAYER 2: kartu foto produk, berada di belakang teks. object-fit: contain, foto tidak dipotong. */}
          <div className={`hero__stage${glbMode ? " hero__stage--glb" : ""}`}>
            <div className="hero__photo">
              <div className="hero__enter">
                <div className="hero__float">
                  <div className="hero__tilt">
                    <figure className={`hero__card${glbMode ? " hero__card--glb" : ""}`} data-hero-mode={glbMode ? "glb" : "photo"}>
                      {glbMode ? (
                        <GlbBoundary onFail={() => setGlbFailed(true)}>
                          <Suspense fallback={<span className="hero__loading" role="status">Memuat model 3D</span>}>
                            <HeroModelCanvas url={HERO_GLB.src} progress={progress} lite={coarse} visible={visible} apiRef={glbApi} reduceMotion={reduceMotion} onAuto={setAutoOn} onFail={() => setGlbFailed(true)} />
                          </Suspense>
                        </GlbBoundary>
                      ) : photoFailed ? (
                        <Placeholder name="Nike Air Force 1 '07" label="Foto belum bisa ditampilkan" />
                      ) : (
                        <img
                          className="hero__img"
                          src={heroPhoto.src}
                          alt={heroPhoto.alt}
                          width={heroPhoto.width}
                          height={heroPhoto.height}
                          // Foto hero adalah elemen terbesar di layar pertama: dimuat langsung dan diprioritaskan.
                          loading="eager"
                          decoding="async"
                          fetchPriority="high"
                          draggable="false"
                          onError={() => setPhotoFailed(true)}
                        />
                      )}
                    </figure>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LAYER 3: headline dan teks (di depan foto) */}
          <div className="hero__content">
            <h1 id="hero-title" className="hero__title">
              <span className="visually-hidden">TEMUKAN SNEAKERS PILIHANMU.</span>
              {HEADLINE.map((line, i) => (
                <span className="hero__line" key={line} aria-hidden="true">
                  <span className={i === HEADLINE.length - 1 ? "hero__line-accent" : undefined}>{line}</span>
                </span>
              ))}
            </h1>
            <p className="hero__sub">Jelajahi koleksi sneakers terbaru dari enam merek ternama. Temukan sepatu kasual dan olahraga yang sesuai dengan gayamu.</p>
            <div className="hero__cta">
              <a className="btn btn--primary" href="#collection" onClick={go("collection")}>
                JELAJAHI KOLEKSI
              </a>
              <a className="btn btn--ghost" href="#story" onClick={go("story")}>
                JELAJAHI LEBIH LANJUT
              </a>
            </div>
          </div>

          {cinematic && (
            <div className="cine__caps">
              <div className="cap cap--story">
                <h2 className="cap__headline">LEBIH DARI SEKADAR SEPATU.</h2>
                <p className="cap__text">Kenali detail desain, karakter, dan model sepatu sneakers pilihan sebelum menentukan pilihanmu.</p>
              </div>
              {detailCaptions.map((d, i) => (
                <div className={`cap cap--detail cap--d${i}`} key={d.id}>
                  <p className="cap__index">
                    {d.index} / {String(detailCaptions.length).padStart(2, "0")}
                  </p>
                  <h3 className="cap__title">{d.title}</h3>
                  <p className="cap__text">{d.text}</p>
                  <p className="cap__note">{glbMode ? detailNoteGlb : detailNote}</p>
                </div>
              ))}
            </div>
          )}

          {/* LAYER 4: keterangan foto, selalu paling atas */}
          <div className="hero__tools">
            {glbMode && (
              <div className="hero__ctrls" role="group" aria-label="Kontrol model 3D">
                <button type="button" aria-label="Perbesar" onClick={() => glbApi.current?.zoom(0.85)}>+</button>
                <button type="button" aria-label="Perkecil" onClick={() => glbApi.current?.zoom(1.18)}>−</button>
                <button type="button" onClick={() => glbApi.current?.reset()}>ATUR ULANG</button>
                <button type="button" aria-pressed={autoOn} onClick={() => glbApi.current?.toggleAuto()}>
                  {autoOn ? "JEDA PUTAR" : "PUTAR"}
                </button>
              </div>
            )}
          </div>

          {cinematic && (
            <p className="hero__hint" aria-hidden="true">
              <span>GULIR</span>
            </p>
          )}
        </section>

        {/* Titik tujuan tombol Discover More: awal adegan "text reveal" di dalam wrapper sinematik. */}
        {cinematic && <span id="story" className="cine__marker" aria-hidden="true" />}
      </div>

      {/* Tanpa adegan sinematik (gerak minimal): teks cerita tampil sebagai section biasa. */}
      {!cinematic && <ScrollStory />}
    </>
  )
}
