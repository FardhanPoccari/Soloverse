import { Component, Suspense, lazy, useEffect, useState } from "react"
import { useInView } from "../hooks/useInView.js"
import { useMediaQuery } from "../hooks/useMediaQuery.js"
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion.js"
import { isWebGLAvailable } from "../three/webgl.js"

// Viewer 3D di halaman produk.
// Three.js dan file GLB baru diunduh ketika:
//   1) produk punya model3D (file GLB di public/models/products/),
//   2) browser mendukung WebGL, dan
//   3) viewer sudah mendekati layar (atau pengunjung menekan "Mulai viewer 3D" saat mode hemat data).
// Jika salah satunya tidak terpenuhi, tampil keterangan yang jelas. Tidak pernah memakai model generik
// sebagai pengganti model produk asli.
const ViewerCanvas = lazy(() => import("../three/ProductViewerCanvas.jsx"))

// Menangkap kegagalan memuat chunk 3D atau file GLB (hilang/rusak) agar halaman tetap jalan.
class ViewerBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.warn("Model 3D gagal dimuat.", error)
    this.props.onFail?.("load")
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const MESSAGES = {
  none: {
    title: "Model 3D asli produk ini belum tersedia",
    text: "Yang tampil di sini adalah foto produk, bukan model 3D. Kami tidak memakai model pengganti atau mengubah foto menjadi 3D palsu.",
  },
  webgl: {
    title: "Perangkat ini belum mendukung tampilan 3D",
    text: "Browser tidak menyediakan WebGL. Foto produk tetap bisa dilihat di galeri.",
  },
  load: {
    title: "Model 3D gagal dimuat",
    text: "File model tidak bisa dibuka saat ini. Foto produk tetap bisa dilihat di galeri.",
  },
  context: {
    title: "Tampilan 3D terhenti",
    text: "Perangkat kehabisan sumber daya grafis. Muat ulang halaman untuk mencoba lagi.",
  },
}

// Keterangan saat model tidak tersedia. Ilustrasi hanya cincin putar 360 derajat, bukan bentuk sepatu.
function Unavailable({ reason, product }) {
  const [photoFailed, setPhotoFailed] = useState(false)
  const msg = MESSAGES[reason] ?? MESSAGES.none
  const name = product.name
  // Tanpa model 3D asli: tampilkan foto produk (bukan model pengganti) dengan keterangan yang jelas.
  const showPhoto = reason === "none" && product.image && !photoFailed
  return (
    <div className={`viewer__empty${showPhoto ? " viewer__empty--photo" : ""}`} role="status">
      {showPhoto ? (
        <img
          className="viewer__photo"
          src={product.image}
          alt={product.imageAlt ?? name}
          width={product.imageSize?.width}
          height={product.imageSize?.height}
          loading="lazy"
          decoding="async"
          onError={() => setPhotoFailed(true)}
        />
      ) : (
      <svg viewBox="0 0 320 160" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="7 10">
          <ellipse cx="160" cy="104" rx="118" ry="30" />
          <ellipse cx="160" cy="104" rx="72" ry="17" />
          <path d="M58 70 L58 112 M262 70 L262 112" strokeDasharray="3 9" />
        </g>
        <text x="160" y="72" textAnchor="middle" fill="currentColor" fontFamily="Space Grotesk, sans-serif" fontSize="30" fontWeight="600" letterSpacing="-1">
          360°
        </text>
      </svg>
      )}
      <p className="viewer__empty-title">{msg.title}</p>
      <p className="viewer__empty-text">{msg.text}</p>
      <span className="visually-hidden">{name}</span>
    </div>
  )
}

export default function ProductViewer({ product }) {
  const [ref, inView] = useInView("250px")
  const [webgl] = useState(() => isWebGLAvailable())
  const [failure, setFailure] = useState(null) // "load" | "context" | null
  const [activated, setActivated] = useState(false)
  const reduceMotion = usePrefersReducedMotion()
  const small = useMediaQuery("(max-width: 768px)")
  const coarse = useMediaQuery("(pointer: coarse)")
  const lite = small || coarse

  const url = product.model3D?.src ?? null
  const saveData = typeof navigator !== "undefined" && Boolean(navigator.connection?.saveData)

  // Pindah produk: mulai dari awal.
  useEffect(() => {
    setFailure(null)
    setActivated(false)
  }, [product.id])

  // Mulai memuat setelah viewer mendekati layar, kecuali pengunjung memakai mode hemat data.
  useEffect(() => {
    if (inView && !saveData) setActivated(true)
  }, [inView, saveData])

  // Alasan kegagalan pertama dipertahankan (kegagalan susulan, misalnya konteks WebGL yang ikut dilepas, diabaikan).
  const reportFailure = (why) => setFailure((prev) => prev ?? why)

  const reason = !url ? "none" : !webgl ? "webgl" : failure
  const status = !url ? "Belum tersedia" : reason ? "Tidak tampil" : "Interaktif"

  return (
    <section id="viewer-3d" className="viewer" aria-labelledby="viewer-title">
      <div className="viewer__head">
        <div>
          <p className="eyebrow">TAMPILAN 3D</p>
          <h2 id="viewer-title" className="viewer__title">
            Putar 360°.
          </h2>
        </div>
        <span className={`viewer__status${url && !reason ? " is-live" : ""}`}>{status}</span>
      </div>

      <div className="viewer__stage" ref={ref}>
        {reason ? (
          <Unavailable reason={reason} product={product} />
        ) : activated ? (
          <ViewerBoundary key={product.id} onFail={reportFailure}>
            <Suspense
              fallback={
                <div className="viewer__loading" role="status">
                  <span className="viewer__spinner" aria-hidden="true" />
                  Menyiapkan tampilan 3D
                </div>
              }
            >
              <ViewerCanvas
                url={url}
                name={product.name}
                lite={lite}
                coarse={coarse}
                reduceMotion={reduceMotion}
                visible={inView}
                onFail={reportFailure}
              />
            </Suspense>
          </ViewerBoundary>
        ) : saveData ? (
          <div className="viewer__empty">
            <p className="viewer__empty-title">Tampilan 3D siap dimuat</p>
            <p className="viewer__empty-text">Mode hemat data aktif, jadi model belum diunduh.</p>
            <button type="button" className="btn btn--primary" onClick={() => setActivated(true)}>
              MULAI TAMPILAN 3D
            </button>
          </div>
        ) : (
          // Belum mendekati layar: model baru diunduh saat viewer hampir terlihat.
          <div className="viewer__loading" role="status">
            <span className="viewer__spinner" aria-hidden="true" />
            Tampilan 3D menunggu
          </div>
        )}
      </div>

      {product.model3D?.author && !reason && (
        <p className="viewer__credit">
          Model 3D "{product.model3D.title}" oleh {product.model3D.author} (
          <a href={product.model3D.source} target="_blank" rel="noreferrer">
            Sketchfab
          </a>
          , {product.model3D.license}). Warna pada model 3D adalah warna model aslinya dan belum tentu sama dengan varian yang dijual.
        </p>
      )}
      <p className="viewer__hint">
        {reason
          ? reason === "none"
            ? "Tampilan ini aktif otomatis setelah model 3D produk tersedia."
            : "Foto produk tetap bisa dilihat di galeri."
          : coarse
            ? "Geser ke kiri atau kanan untuk memutar. Cubit untuk zoom, atau pakai tombol + dan −."
            : "Seret untuk memutar 360°. Tahan Ctrl dan gulir untuk memperbesar, atau pakai tombol + dan −."}
      </p>
    </section>
  )
}
