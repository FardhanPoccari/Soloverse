import { useState } from "react"

// Foto produk. Jika foto belum ada (image: null) atau gagal dimuat, tampil placeholder
// yang jelas: garis putus-putus dan tulisan "Foto produk menyusul".
// Placeholder ini sengaja tidak meniru tampilan sepatu tertentu.
export function Placeholder({ name, label = "Foto produk menyusul" }) {
  return (
    <div className="pimg pimg--empty" role="img" aria-label={`Foto ${name} belum tersedia`}>
      <svg viewBox="0 0 800 420" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="10 12" strokeLinecap="round" strokeLinejoin="round">
          <path d="M58 300 Q56 266 96 262 L690 258 Q766 258 768 296 Q768 316 730 318 L92 322 Q58 322 58 300 Z" />
          <path d="M96 262 C92 196 98 136 122 98 C134 78 168 76 198 94 C236 116 258 150 306 158 L366 166 C424 156 470 132 524 152 C606 182 704 214 738 258" />
        </g>
      </svg>
      <span>{label}</span>
    </div>
  )
}

export default function ProductImage({ product }) {
  const [failed, setFailed] = useState(false)
  if (!product.image || failed) return <Placeholder name={product.name} label={failed ? "Foto belum bisa ditampilkan" : undefined} />
  return (
    <img
      className="pimg pimg--photo"
      src={product.image}
      alt={product.imageAlt ?? product.name}
      // Ukuran asli file dipakai agar browser memesan ruang sebelum foto termuat (tanpa layout bergeser).
      width={product.imageSize?.width ?? 800}
      height={product.imageSize?.height ?? 600}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
