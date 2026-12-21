import * as THREE from "three"

// Alat bantu untuk model GLB produk: ukuran seragam, tekstur ringan, dan pembersihan memori.

const TARGET_LENGTH = 4 // sisi terpanjang model setelah diskalakan (satuan Three.js)

// Menghitung skala dan posisi agar model apa pun (ukuran/pusat berbeda) berdiri di lantai (y = 0),
// berada di tengah, dan memiliki ukuran seragam. Model asli tidak diubah.
export function computeFit(object) {
  object.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(object)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const longest = Math.max(size.x, size.y, size.z) || 1
  const scale = TARGET_LENGTH / longest
  return {
    scale,
    // Pindahkan pusat ke x/z = 0 dan dasar ke y = 0 (setelah diskalakan).
    offset: [-center.x * scale, -box.min.y * scale, -center.z * scale],
    // Bentuk akhir (dipakai untuk memosisikan kamera).
    height: size.y * scale,
    footprint: [size.x * scale, size.z * scale],
    radius: 0.5 * size.length() * scale,
  }
}

// Jarak kamera terdekat agar SELURUH bounding box model tetap berada di dalam kanvas
// (|NDC| <= fill) pada semua sudut putar dan semua ketinggian kamera yang mungkin.
// Dihitung dari ukuran model sebenarnya dan rasio kanvas (bukan perkiraan tetap),
// jadi aman untuk desktop, tablet, dan HP, dan hasilnya tidak berubah saat model diputar.
// elevations: sudut elevasi kamera (radian) yang mungkin dipakai; fill: 0..1, porsi kanvas yang boleh terisi.
export function fitDistance(fit, fov, aspect, { elevations = [0.3], fill = 0.7 } = {}) {
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.05, 200)
  cam.updateProjectionMatrix()
  const ty = fit.height * 0.45
  const [sx, sz] = fit.footprint
  const corners = []
  for (const x of [-sx / 2, sx / 2]) for (const y of [0, fit.height]) for (const z of [-sz / 2, sz / 2]) corners.push(new THREE.Vector3(x, y, z))
  const v = new THREE.Vector3()
  const worst = (d) => {
    let m = 0
    for (const el of elevations) {
      for (let k = 0; k < 12; k++) {
        const az = (k * Math.PI) / 12 // kotak simetris 180 derajat, cukup setengah putaran
        cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d + ty, Math.cos(az) * Math.cos(el) * d)
        cam.lookAt(0, ty, 0)
        cam.updateMatrixWorld(true)
        for (const c of corners) {
          v.copy(c).project(cam)
          m = Math.max(m, Math.abs(v.x), Math.abs(v.y))
        }
      }
    }
    return m
  }
  let lo = fit.radius * 0.6
  let hi = fit.radius * 25
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (worst(mid) > fill) lo = mid
    else hi = mid
  }
  return hi
}

const isDrawable = (img) =>
  (typeof ImageBitmap !== "undefined" && img instanceof ImageBitmap) ||
  (typeof HTMLImageElement !== "undefined" && img instanceof HTMLImageElement) ||
  (typeof HTMLCanvasElement !== "undefined" && img instanceof HTMLCanvasElement)

// Mengecilkan tekstur yang terlalu besar dan mengatur anisotropy sesuai perangkat.
// Di HP, tekstur 4K menghabiskan memori GPU tanpa terlihat bedanya, jadi dibatasi.
export function optimizeTextures(root, { maxSize, anisotropy }) {
  if (root.userData.texturesOptimized) return
  root.userData.texturesOptimized = true
  const seen = new Set()

  root.traverse((obj) => {
    if (!obj.material) return
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const mat of mats) {
      for (const value of Object.values(mat)) {
        if (!value || !value.isTexture || seen.has(value)) continue
        seen.add(value)
        value.anisotropy = anisotropy

        const img = value.image
        if (!img || !isDrawable(img)) continue
        const w = img.width
        const h = img.height
        const longest = Math.max(w, h)
        if (longest <= maxSize) continue
        const ratio = maxSize / longest
        const canvas = document.createElement("canvas")
        canvas.width = Math.max(1, Math.round(w * ratio))
        canvas.height = Math.max(1, Math.round(h * ratio))
        const ctx = canvas.getContext("2d")
        if (!ctx) continue
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        if (typeof img.close === "function") img.close()
        value.image = canvas
        value.needsUpdate = true
      }
    }
  })
}

// Melepas geometri, material, dan tekstur dari memori GPU.
export function disposeObject(root) {
  const seen = new Set()
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose()
    if (!obj.material) return
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const mat of mats) {
      for (const value of Object.values(mat)) {
        if (value && value.isTexture && !seen.has(value)) {
          seen.add(value)
          value.dispose()
        }
      }
      mat.dispose()
    }
  })
}

// Framing adaptif: tabel jarak kamera minimum untuk setiap sudut putar (azimut) dan elevasi.
// Dibanding satu jarak tetap untuk kondisi terburuk, sepatu tampil lebih besar di sudut yang memendek
// (mis. tampak 3/4 atau depan) namun tetap TIDAK PERNAH keluar dari kanvas. Dipakai per frame dengan interpolasi.
export function buildFitTable(fit, fov, aspect, { elevations, fill = 0.8, azSteps = 24 } = {}) {
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.05, 200)
  cam.updateProjectionMatrix()
  const ty = fit.height * 0.45
  const [sx, sz] = fit.footprint
  const corners = []
  for (const x of [-sx / 2, sx / 2]) for (const y of [0, fit.height]) for (const z of [-sz / 2, sz / 2]) corners.push(new THREE.Vector3(x, y, z))
  const v = new THREE.Vector3()
  const extent = (az, el, d) => {
    cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d + ty, Math.cos(az) * Math.cos(el) * d)
    cam.lookAt(0, ty, 0)
    cam.updateMatrixWorld(true)
    let m = 0
    for (const c of corners) {
      v.copy(c).project(cam)
      m = Math.max(m, Math.abs(v.x), Math.abs(v.y))
    }
    return m
  }
  const table = elevations.map((el) =>
    Array.from({ length: azSteps + 1 }, (_, i) => {
      const az = (i * Math.PI) / azSteps
      let lo = fit.radius * 0.6
      let hi = fit.radius * 25
      for (let k = 0; k < 26; k++) {
        const mid = (lo + hi) / 2
        if (extent(az, el, mid) > fill) lo = mid
        else hi = mid
      }
      return hi
    }),
  )
  // Jarak untuk (az, el) sembarang lewat interpolasi bilinear. Kotak simetris 180 derajat, jadi az dilipat ke 0..PI.
  return (az, el) => {
    const f = ((((az % Math.PI) + Math.PI) % Math.PI) / Math.PI) * azSteps
    const i0 = Math.min(azSteps - 1, Math.floor(f))
    const ta = f - i0
    const e = Math.min(elevations[elevations.length - 1], Math.max(elevations[0], el))
    let j0 = 0
    while (j0 < elevations.length - 2 && e > elevations[j0 + 1]) j0++
    const te = (e - elevations[j0]) / (elevations[j0 + 1] - elevations[j0])
    const at = (j) => table[j][i0] * (1 - ta) + table[j][i0 + 1] * ta
    return at(j0) * (1 - te) + at(j0 + 1) * te
  }
}
