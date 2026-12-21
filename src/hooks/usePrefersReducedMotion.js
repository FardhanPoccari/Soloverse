import { useMediaQuery } from "./useMediaQuery.js"

// true jika perangkat pengunjung meminta animasi dikurangi.
// Dipakai di hero dan nanti di animasi scroll.
export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)")
}
