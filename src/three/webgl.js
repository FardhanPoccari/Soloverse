// Mengecek apakah browser bisa menjalankan WebGL (WebGL2, WebGL, atau fallback experimental-webgl).
// Jika tidak, hero menampilkan gambar cadangan (bukan error).
export function isWebGLAvailable() {
  try {
    if (typeof window === "undefined" || typeof document === "undefined") return false
    if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) return false
    const canvas = document.createElement("canvas")
    const opts = { failIfMajorPerformanceCaveat: false }
    const gl =
      canvas.getContext("webgl2", opts) ||
      canvas.getContext("webgl", opts) ||
      canvas.getContext("experimental-webgl", opts)
    if (!gl) return false
    // Lepas konteks uji coba agar tidak menghabiskan slot WebGL browser.
    gl.getExtension?.("WEBGL_lose_context")?.loseContext()
    return true
  } catch {
    return false
  }
}
