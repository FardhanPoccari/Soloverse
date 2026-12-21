import { useState } from "react"

// Foto kecil produk untuk drawer. Tanpa foto (atau foto gagal dimuat) tampil kotak putus-putus,
// bukan gambar rusak dan bukan foto sepatu lain.
export default function ProductThumb({ product }) {
  const [failed, setFailed] = useState(false)
  if (!product.image || failed) {
    return (
      <span className="thumb thumb--empty" role="img" aria-label={`Foto ${product.name} belum tersedia`}>
        <svg viewBox="0 0 800 420" aria-hidden="true" focusable="false">
          <g fill="none" stroke="currentColor" strokeWidth="14" strokeDasharray="30 30" strokeLinecap="round" strokeLinejoin="round">
            <path d="M58 300 Q56 266 96 262 L690 258 Q766 258 768 296 Q768 316 730 318 L92 322 Q58 322 58 300 Z" />
            <path d="M96 262 C92 196 98 136 122 98 C134 78 168 76 198 94 C236 116 258 150 306 158 L366 166 C424 156 470 132 524 152 C606 182 704 214 738 258" />
          </g>
        </svg>
      </span>
    )
  }
  return (
    <img className="thumb thumb--photo" src={product.image} alt={product.imageAlt ?? product.name} width="96" height="96" loading="lazy" decoding="async" onError={() => setFailed(true)} />
  )
}
