import * as THREE from "three"

// Tekstur permukaan yang dibuat lewat kode (canvas), tanpa mengunduh file gambar.
// Dipakai sebagai bump map agar material terasa nyata: rajut, karet, busa.

function makeCanvas(size, draw, repeat = [1, 1]) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  draw(canvas.getContext("2d"), size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat[0], repeat[1])
  tex.anisotropy = 4
  return tex
}

// Rajut mesh: lubang kecil berselang-seling.
export function knitTexture(repeat) {
  return makeCanvas(128, (ctx, s) => {
    ctx.fillStyle = "#c8c8c8"
    ctx.fillRect(0, 0, s, s)
    const step = s / 8
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const x = col * step + (row % 2 ? step / 2 : 0)
        const y = row * step
        const g = ctx.createRadialGradient(x, y + step / 2, 0, x, y + step / 2, step * 0.5)
        g.addColorStop(0, "#202020")
        g.addColorStop(1, "#c8c8c8")
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.ellipse(x, y + step / 2, step * 0.42, step * 0.34, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }, repeat)
}

// Busa midsole: butiran halus.
export function foamTexture(repeat) {
  return makeCanvas(128, (ctx, s) => {
    ctx.fillStyle = "#909090"
    ctx.fillRect(0, 0, s, s)
    for (let i = 0; i < 1400; i++) {
      const v = 110 + Math.random() * 90
      ctx.fillStyle = `rgb(${v},${v},${v})`
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2)
    }
  }, repeat)
}

// Karet outsole: alur tegak seperti lug.
export function rubberTexture(repeat) {
  return makeCanvas(64, (ctx, s) => {
    ctx.fillStyle = "#d0d0d0"
    ctx.fillRect(0, 0, s, s)
    ctx.fillStyle = "#303030"
    ctx.fillRect(0, 0, s * 0.22, s)
    ctx.fillStyle = "#808080"
    ctx.fillRect(s * 0.22, 0, s * 0.06, s)
  }, repeat)
}

// Kulit sintetis: pori halus.
export function leatherTexture(repeat) {
  return makeCanvas(128, (ctx, s) => {
    ctx.fillStyle = "#b0b0b0"
    ctx.fillRect(0, 0, s, s)
    for (let i = 0; i < 900; i++) {
      const v = 120 + Math.random() * 70
      ctx.fillStyle = `rgb(${v},${v},${v})`
      ctx.beginPath()
      ctx.arc(Math.random() * s, Math.random() * s, 1 + Math.random() * 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }, repeat)
}

// Bayangan lunak di lantai (gradasi radial), dipakai sebagai alas sepatu melayang.
export function shadowTexture() {
  const tex = makeCanvas(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    g.addColorStop(0, "rgba(0,0,0,0.85)")
    g.addColorStop(0.45, "rgba(0,0,0,0.38)")
    g.addColorStop(1, "rgba(0,0,0,0)")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, s, s)
  })
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}
