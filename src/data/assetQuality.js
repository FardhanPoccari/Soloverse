// Standar kualitas foto. Sisi terpanjang file ASLI (px) minimal:
//   hero 1600, katalog 1200, detail produk 1600.
// File tidak pernah diperbesar (tanpa upscale, tanpa AI). Jika file lebih kecil dari standar,
// foto tetap dipakai sebagai pratinjau dan ditandai SEMENTARA.
export const MIN_LONG_SIDE = { hero: 1600, catalog: 1200, detail: 1600 }

export const longSide = (size) => (size ? Math.max(size.width ?? 0, size.height ?? 0) : 0)

export function assessPhoto(size) {
  const px = longSide(size)
  const ok = (role) => px >= MIN_LONG_SIDE[role]
  return {
    px,
    hero: ok("hero"),
    catalog: ok("catalog"),
    detail: ok("detail"),
    // Sementara = belum memenuhi standar katalog (terendah). Selama sementara, UI memberi label jujur.
    temporary: !ok("catalog"),
  }
}
