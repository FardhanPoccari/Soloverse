import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// Three.js dan GSAP dipisah ke file sendiri saat nanti di-import.
// Beranda tidak perlu mengunduh kode 3D sebelum viewer dibuka.
export default defineConfig({
  plugins: [react()],
  build: {
    // Chunk "three" besar, tetapi hanya diunduh saat panggung 3D hero dimuat (lazy).
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // React dan router di chunk sendiri. Tanpa ini, React ikut terbawa ke chunk "three"
          // dan seluruh situs (1,2 MB) harus mengunduh Three.js walau 3D belum dibutuhkan.
          if (id.includes("vite/preload-helper") || id.includes("vite/modulepreload-polyfill")) {
            return "react-vendor" // helper bawaan Vite untuk import() dinamis
          }
          if (/node_modules\/(react|react-dom|scheduler|react-router|react-reconciler)\//.test(id)) {
            return "react-vendor"
          }
          if (id.includes("node_modules/three") || id.includes("@react-three")) {
            return "three"
          }
          if (id.includes("node_modules/gsap") || id.includes("@gsap")) {
            return "gsap"
          }
        },
      },
    },
  },
})
