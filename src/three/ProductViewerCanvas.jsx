import { Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { OrbitControls, PerformanceMonitor, useGLTF, useProgress } from "@react-three/drei"
import * as THREE from "three"
import StudioLights from "./StudioLights.jsx"
import { computeFit, disposeObject, fitDistance, optimizeTextures } from "./modelUtils.js"
import { shadowTexture } from "./textures.js"

// Viewer 3D produk. File ini dimuat belakangan (lazy) oleh components/ProductViewer.jsx,
// jadi Three.js tidak diunduh sebelum pengunjung membutuhkannya.
//
// Cara kerja:
//   - Model GLB dimuat, dinormalkan ukurannya (computeFit), lalu berdiri di lantai.
//   - Kamera mengorbit model (OrbitControls): drag = putar 360 derajat, zoom lewat tombol/cubit/Ctrl+scroll.
//   - CameraRig mengurus animasi zoom dan reset kamera.

// Decoder Draco ikut di project (public/draco/gltf), tidak mengunduh dari CDN luar.
export const DRACO_PATH = "/draco/gltf/"

const MIN_DIST = 0.45 // batas zoom in, dikali jarak dasar
const MAX_DIST = 1.8 // batas zoom out
const VIEW_DIR = new THREE.Vector3(0.78, 0.3, 1).normalize() // arah pandang awal (3/4 dari depan)
const UP = new THREE.Vector3(0, 1, 0)

// Bayangan lantai lunak di bawah model (gradasi radial, satu mesh). Model diam, jadi bayangan tidak perlu
// dihitung ulang tiap frame: tanpa render pass tambahan, hemat GPU di HP.
export function FloorShadow({ footprint }) {
  const map = useMemo(() => shadowTexture(), [])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0]} scale={[footprint[0] * 1.5 + 0.6, footprint[1] * 1.7 + 0.6, 1]} renderOrder={-1}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={map} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

// Model GLB. Dibersihkan dari memori saat viewer ditutup.
export function GlbModel({ url, lite, onFit }) {
  const { scene } = useGLTF(url, DRACO_PATH)
  const gl = useThree((s) => s.gl)
  const cleanup = useRef(null)

  const fit = useMemo(() => {
    optimizeTextures(scene, {
      maxSize: lite ? 1024 : 2048,
      anisotropy: Math.min(gl.capabilities.getMaxAnisotropy(), lite ? 2 : 8),
    })
    return computeFit(scene)
  }, [scene, gl, lite])

  useEffect(() => {
    onFit(fit)
  }, [fit, onFit])

  // Pembersihan ditunda sesaat supaya React StrictMode (mode dev) tidak membuang model yang masih dipakai.
  useEffect(() => {
    clearTimeout(cleanup.current)
    return () => {
      cleanup.current = setTimeout(() => {
        disposeObject(scene)
        useGLTF.clear(url)
      }, 0)
    }
  }, [scene, url])

  return (
    <>
      <FloorShadow footprint={fit.footprint} />
      <group scale={fit.scale} position={fit.offset}>
        <primitive object={scene} />
      </group>
    </>
  )
}

// Kamera: posisi awal, animasi zoom, dan animasi reset. Dikendalikan lewat apiRef oleh tombol.
function CameraRig({ fit, controlsRef, apiRef, reduceMotion }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const dom = useThree((s) => s.gl.domElement)
  const target = useMemo(() => new THREE.Vector3(0, fit ? fit.height * 0.45 : 0, 0), [fit])
  const anim = useRef({ reset: false, dist: null })
  const state = useRef({ fit: null, base: 0 })
  const home = useRef({ pos: new THREE.Vector3() })

  // Jarak dasar: seluruh model muat di layar, di HP (layar sempit) maupun desktop.
  // Dari bounding box model dan rasio kanvas; elevasi mengikuti batas polar OrbitControls (0.08pi..0.52pi).
  const base = useMemo(() => {
    if (!fit) return 0
    return fitDistance(fit, camera.fov, size.width / Math.max(1, size.height), { elevations: [-0.05, 0.4, 0.9, 1.32], fill: 0.9 })
  }, [fit, camera.fov, size.width, size.height])

  useImperativeHandle(apiRef, () => ({
    zoom(factor) {
      const c = controlsRef.current
      if (!c) return
      const now = camera.position.distanceTo(c.target)
      anim.current.reset = false
      anim.current.dist = THREE.MathUtils.clamp(now * factor, base * MIN_DIST, base * MAX_DIST)
    },
    reset() {
      anim.current.dist = null
      anim.current.reset = true
    },
    rotate(angle) {
      const c = controlsRef.current
      if (!c) return
      const offset = camera.position.clone().sub(c.target).applyAxisAngle(UP, angle)
      camera.position.copy(c.target).add(offset)
      c.update()
    },
    cancel() {
      anim.current.reset = false
      anim.current.dist = null
    },
  }))

  useFrame((_, delta) => {
    const c = controlsRef.current
    // Layar sentuh: geser vertikal tetap menggulir halaman, geser horizontal memutar model.
    // OrbitControls memasang touch-action: none, jadi diganti di sini (dicek tiap frame, murah).
    if (dom.style.touchAction !== "pan-y") dom.style.touchAction = "pan-y"
    if (!c || !fit || !base) return
    const s = state.current

    // Model baru: pasang kamera di posisi awal. Ukuran layar berubah: skalakan jarak, arah pandang dipertahankan.
    if (s.fit !== fit) {
      c.target.copy(target)
      camera.position.copy(target).addScaledVector(VIEW_DIR, base)
      s.fit = fit
      s.base = base
    } else if (s.base !== base) {
      const offset = camera.position.clone().sub(c.target).multiplyScalar(base / s.base)
      camera.position.copy(c.target).add(offset)
      s.base = base
    }
    c.minDistance = base * MIN_DIST
    c.maxDistance = base * MAX_DIST
    home.current.pos.copy(target).addScaledVector(VIEW_DIR, base)

    const a = anim.current
    if (a.reset) {
      if (reduceMotion) {
        camera.position.copy(home.current.pos)
        a.reset = false
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, home.current.pos.x, 6, delta)
        camera.position.y = THREE.MathUtils.damp(camera.position.y, home.current.pos.y, 6, delta)
        camera.position.z = THREE.MathUtils.damp(camera.position.z, home.current.pos.z, 6, delta)
        if (camera.position.distanceTo(home.current.pos) < 0.004) {
          camera.position.copy(home.current.pos)
          a.reset = false
        }
      }
      c.target.lerp(target, reduceMotion ? 1 : Math.min(1, delta * 6))
    } else if (a.dist !== null) {
      const offset = camera.position.clone().sub(c.target)
      const now = offset.length()
      const next = reduceMotion ? a.dist : THREE.MathUtils.damp(now, a.dist, 7, delta)
      camera.position.copy(c.target).add(offset.setLength(next))
      if (Math.abs(next - a.dist) < 0.003) a.dist = null
    }
  })

  return null
}

// Indikator loading. useProgress membaca kemajuan pengunduhan GLB.
function LoadingOverlay() {
  const { active, progress } = useProgress()
  if (!active) return null
  return (
    <div className="viewer__loading" role="status">
      <span className="viewer__spinner" aria-hidden="true" />
      Memuat model 3D {Math.round(progress)}%
    </div>
  )
}

export default function ProductViewerCanvas({ url, name, lite, coarse, reduceMotion, visible, onFail }) {
  const alive = useRef(true)
  const controlsRef = useRef()
  const apiRef = useRef()
  const [fit, setFit] = useState(null)
  const [auto, setAuto] = useState(!reduceMotion)
  const [dpr, setDpr] = useState(lite ? 1.5 : 2)
  const [wheelHint, setWheelHint] = useState(false)
  const hintTimer = useRef(null)

  // Saat viewer ditutup, R3F melepas konteks WebGL (itu normal, bukan kegagalan). Tandai agar tidak dilaporkan.
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      clearTimeout(hintTimer.current)
    }
  }, [])

  // Scroll biasa tetap menggulir halaman. Zoom dengan roda mouse hanya aktif bersama Ctrl/Cmd
  // (cubit di trackpad juga terkirim sebagai Ctrl + roda).
  const onWheelCapture = (e) => {
    if (e.ctrlKey || e.metaKey) return
    e.stopPropagation()
    setWheelHint(true)
    clearTimeout(hintTimer.current)
    hintTimer.current = setTimeout(() => setWheelHint(false), 1400)
  }

  const onKeyDown = (e) => {
    const api = apiRef.current
    if (!api) return
    const keys = {
      ArrowLeft: () => api.rotate(0.22),
      ArrowRight: () => api.rotate(-0.22),
      "+": () => api.zoom(0.8),
      "=": () => api.zoom(0.8),
      "-": () => api.zoom(1.25),
      0: () => api.reset(),
    }
    const run = keys[e.key]
    if (run) {
      e.preventDefault()
      run()
    }
  }

  return (
    <div
      className="viewer__canvas"
      tabIndex={0}
      role="group"
      aria-label={`Tampilan 3D ${name}. Tombol panah kiri dan kanan memutar, plus dan minus memperbesar atau memperkecil, angka nol mengatur ulang.`}
      onWheelCapture={onWheelCapture}
      onKeyDown={onKeyDown}
    >
      <Canvas
        // Berhenti menggambar saat viewer tidak terlihat, agar hemat baterai.
        frameloop={visible ? "always" : "never"}
        dpr={[1, dpr]}
        camera={{ fov: 30, near: 0.1, far: 80, position: [4, 2, 9] }}
        gl={{ antialias: !lite, alpha: true, powerPreference: "default" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault()
            if (alive.current) onFail?.("context")
          })
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <StudioLights lite={lite} />

        <Suspense fallback={null}>
          <GlbModel url={url} lite={lite} onFit={setFit} />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          enableDamping={!reduceMotion}
          dampingFactor={0.08}
          rotateSpeed={coarse ? 0.9 : 0.7}
          autoRotate={auto}
          autoRotateSpeed={1.4}
          minPolarAngle={Math.PI * 0.08}
          maxPolarAngle={Math.PI * 0.52}
          onStart={() => apiRef.current?.cancel()}
        />
        <CameraRig fit={fit} controlsRef={controlsRef} apiRef={apiRef} reduceMotion={reduceMotion} />
      </Canvas>

      <LoadingOverlay />

      {wheelHint && (
        <p className="viewer__wheelhint" role="status">
          Tahan Ctrl dan gulir untuk memperbesar
        </p>
      )}

      <div className="viewer__tools" role="toolbar" aria-label="Kontrol tampilan 3D">
        <button type="button" onClick={() => setAuto((a) => !a)} aria-pressed={auto}>
          {auto ? "Jeda putar" : "Putar otomatis"}
        </button>
        <button type="button" onClick={() => apiRef.current?.zoom(1.25)} aria-label="Perkecil">
          −
        </button>
        <button type="button" onClick={() => apiRef.current?.zoom(0.8)} aria-label="Perbesar">
          +
        </button>
        <button type="button" onClick={() => apiRef.current?.reset()}>
          Atur ulang
        </button>
      </div>
    </div>
  )
}
