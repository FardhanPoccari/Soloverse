import { Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useProgress } from "@react-three/drei"
import * as THREE from "three"
import StudioLights from "./StudioLights.jsx"
import { GlbModel } from "./ProductViewerCanvas.jsx"
import { buildFitTable } from "./modelUtils.js"

// Hero 3D: hanya dimuat jika ada GLB produk asli yang terverifikasi (data/modelRegistry.js).
// Interaksi (tanpa OrbitControls, supaya tidak berebut kamera dengan animasi scroll):
//   - drag mouse / sentuh horizontal   : putar 360 derajat (sentuh vertikal tetap menggulir halaman: touch-action pan-y)
//   - tombol + / - atau Ctrl+scroll    : zoom
//   - tombol Reset                     : kembali ke pose awal dengan transisi halus
//   - scroll halaman                   : kamera berputar dan mendekat (progress dari ScrollTrigger)
const BASE_AZ = Math.atan2(0.78, 1)
const BASE_EL = 0.3
const damp = (a, b, k, dt) => THREE.MathUtils.damp(a, b, k, dt)
// Porsi kanvas yang boleh terisi sepatu (0..1) pada kondisi terburuk. Sisanya adalah ruang kosong di sekeliling.
// 0.93: sepatu tampil besar tetapi tetap utuh di semua sudut putar (sisa 7% sebagai margin).
const FILL = 0.93
// Rentang elevasi kamera: BASE_EL + pitch (-0.35..0.5) + scroll (0..0.25).
const ELEVATIONS = [-0.05, 0.3, 0.7, 1.05]
// Pose awal selalu utuh. Zoom-in boleh mendekat sampai ~1,35x (tepi sepatu pada sudut tertentu boleh keluar bingkai
// saat memperbesar detail); lebih dekat dari itu garis potong kanvas terlalu terlihat. Zoom-out sampai 0,55x.
const MIN_ZOOM = 0.74
const MAX_ZOOM = 1.8
// Putar otomatis: kecepatan (radian per detik, satu putaran penuh sekitar 14 detik) dan jeda setelah pengunjung menyeret.
const AUTO_SPEED = 0.45
const AUTO_RESUME_MS = 2200

function Rig({ fit, progress, apiRef, reduceMotion, onAuto }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const dom = useThree((s) => s.gl.domElement)
  const st = useRef({ yaw: 0, yawT: 0, pitch: 0, pitchT: 0, zoom: 1, zoomT: 1, drag: null, vel: 0, auto: !reduceMotion, resumeAt: 0 })

  // Tabel jarak kamera dari bounding box model dan rasio kanvas (lihat buildFitTable di modelUtils.js).
  // Dibuat ulang hanya saat model atau ukuran kanvas berubah.
  const distAt = useMemo(() => {
    if (!fit) return null
    return buildFitTable(fit, camera.fov, size.width / Math.max(1, size.height), { elevations: ELEVATIONS, fill: FILL })
  }, [fit, camera.fov, size.width, size.height])
  const distSmooth = useRef(null)

  useImperativeHandle(apiRef, () => ({
    zoom: (f) => (st.current.zoomT = THREE.MathUtils.clamp(st.current.zoomT * f, MIN_ZOOM, MAX_ZOOM)),
    // Kembali ke putaran terdekat yang setara (kelipatan 360 derajat) agar tidak berputar balik berkali-kali.
    reset: () =>
      Object.assign(st.current, {
        yawT: Math.round(st.current.yaw / (Math.PI * 2)) * Math.PI * 2,
        pitchT: 0,
        zoomT: 1,
        vel: 0,
        resumeAt: performance.now() + 1400,
      }),
    // Menyalakan atau mematikan putar otomatis. Mengembalikan keadaan baru.
    toggleAuto: () => {
      const s = st.current
      s.auto = !s.auto
      s.resumeAt = 0
      onAuto?.(s.auto)
      return s.auto
    },
  }))

  useEffect(() => {
    onAuto?.(st.current.auto)
  }, [onAuto])

  useEffect(() => {
    const s = st.current
    const down = (e) => {
      s.drag = { x: e.clientX, y: e.clientY }
      dom.setPointerCapture?.(e.pointerId)
    }
    const move = (e) => {
      if (!s.drag) return
      const dx = e.clientX - s.drag.x
      const dy = e.clientY - s.drag.y
      s.drag = { x: e.clientX, y: e.clientY }
      s.yawT -= dx * 0.008
      s.pitchT = THREE.MathUtils.clamp(s.pitchT + dy * 0.004, -0.35, 0.5)
    }
    const up = (e) => {
      s.drag = null
      s.resumeAt = performance.now() + AUTO_RESUME_MS
      dom.releasePointerCapture?.(e.pointerId)
    }
    const wheel = (e) => {
      if (!e.ctrlKey) return // scroll biasa tetap menggulir halaman
      e.preventDefault()
      s.zoomT = THREE.MathUtils.clamp(s.zoomT * (e.deltaY > 0 ? 1.08 : 0.92), MIN_ZOOM, MAX_ZOOM)
    }
    dom.addEventListener("pointerdown", down)
    dom.addEventListener("pointermove", move)
    dom.addEventListener("pointerup", up)
    dom.addEventListener("pointercancel", up)
    dom.addEventListener("wheel", wheel, { passive: false })
    return () => {
      dom.removeEventListener("pointerdown", down)
      dom.removeEventListener("pointermove", move)
      dom.removeEventListener("pointerup", up)
      dom.removeEventListener("pointercancel", up)
      dom.removeEventListener("wheel", wheel)
    }
  }, [dom])

  useFrame((_, dt) => {
    if (!fit || !distAt) return
    const s = st.current
    const k = reduceMotion ? 60 : 8
    // Putar otomatis berhenti saat diseret dan lanjut pelan-pelan setelah jeda.
    if (s.auto && !reduceMotion && !s.drag && performance.now() > s.resumeAt) s.yawT += AUTO_SPEED * Math.min(dt, 0.05)
    s.yaw = damp(s.yaw, s.yawT, k, dt)
    s.pitch = damp(s.pitch, s.pitchT, k, dt)
    s.zoom = damp(s.zoom, s.zoomT, k, dt)
    const p = reduceMotion ? 0 : (progress.current ?? 0)
    const az = BASE_AZ + s.yaw + p * Math.PI * 1.2
    const el = BASE_EL + s.pitch + p * 0.25
    // Tidak ada dolly dari scroll: kartu sudah membesar lewat animasi GSAP, jadi model tetap utuh di dalam kanvas.
    // Jarak mengikuti sudut pandang saat ini (selalu utuh), dihaluskan agar tidak terasa bergetar.
    const target = distAt(az, el)
    distSmooth.current = distSmooth.current == null ? target : damp(distSmooth.current, target, reduceMotion ? 60 : 10, dt)
    const dist = distSmooth.current * s.zoom
    const ty = fit.height * 0.45
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist + ty, Math.cos(az) * Math.cos(el) * dist)
    camera.lookAt(0, ty, 0)
  })
  return null
}

function Loader() {
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="hero__loading" role="status">
      Memuat model 3D {Math.round(progress)}%
    </div>
  )
}

export default function HeroModelCanvas({ url, progress, lite, visible, apiRef, reduceMotion, onAuto, onFail }) {
  const [fit, setFit] = useState(null)
  useEffect(() => () => setFit(null), [url])
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  return (
    <>
      <Canvas
        className="hero__glb"
        // Ukuran dibaca dari offsetWidth/Height: animasi scale/rotate GSAP pada kartu tidak boleh memengaruhi rasio kanvas.
        resize={{ offsetSize: true }}
        dpr={lite ? [1, 1.5] : [1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 30, position: [3, 1.6, 6], near: 0.05, far: 80 }}
        gl={{ antialias: !lite, alpha: true, powerPreference: "default" }}
        style={{ touchAction: "pan-y" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault()
            if (alive.current) onFail?.("context")
          })
        }}
      >
        <StudioLights lite={lite} />
        <Suspense fallback={null}>
          <GlbModel url={url} lite={lite} onFit={setFit} />
        </Suspense>
        <Rig fit={fit} progress={progress} apiRef={apiRef} reduceMotion={reduceMotion} onAuto={onAuto} />
      </Canvas>
      <Loader />
    </>
  )
}
