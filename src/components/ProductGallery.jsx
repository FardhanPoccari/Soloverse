import { useEffect, useMemo, useState } from "react"
import { Placeholder } from "./ProductImage.jsx"

// Galeri foto produk: gambar utama besar, thumbnail yang bisa dipilih, transisi halus.
// Sumber: product.image (foto utama) lalu product.gallery (foto tambahan), keduanya dari products.js.
// - Gambar yang gagal dimuat diganti placeholder (tidak ada gambar rusak).
// - Tanpa foto sama sekali: satu placeholder yang jelas, tanpa thumbnail palsu.
// - Format WebP dianjurkan. Jika ada "fallback" (JPG/PNG), WebP dipakai browser yang mendukung.
function buildSlides(product) {
  const slides = []
  if (product.image) slides.push({ src: product.image, alt: product.imageAlt ?? product.name, width: product.imageSize?.width, height: product.imageSize?.height })
  for (const g of product.gallery ?? []) {
    if (g?.src) slides.push({ src: g.src, fallback: g.fallback, alt: g.alt || product.name })
  }
  return slides
}

function Slide({ slide, name, eager, onError, failed }) {
  if (failed) return <Placeholder name={name} label="Foto ini belum bisa ditampilkan" />
  return (
    <picture>
      {slide.fallback && <source srcSet={slide.src} type="image/webp" />}
      <img
        className="gallery__img"
        src={slide.fallback ?? slide.src}
        alt={slide.alt}
        width={slide.width ?? 1200}
        height={slide.height ?? 900}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : undefined}
        onError={onError}
      />
    </picture>
  )
}

export default function ProductGallery({ product }) {
  const slides = useMemo(() => buildSlides(product), [product])
  const [index, setIndex] = useState(0)
  const [failed, setFailed] = useState(() => new Set())

  // Pindah produk: kembali ke foto pertama.
  useEffect(() => {
    setIndex(0)
    setFailed(new Set())
  }, [product.id])

  const count = slides.length
  const current = slides[index]
  const go = (step) => setIndex((i) => (i + step + count) % count)

  const markFailed = (i) => setFailed((set) => new Set(set).add(i))

  return (
    <div className="gallery">
      <div className={`gallery__main${count > 0 ? " gallery__main--photo" : ""}`}>
        {count === 0 ? (
          <Placeholder name={product.name} />
        ) : (
          // key mengganti elemen saat foto berubah, sehingga animasi masuk (fade) dimainkan ulang.
          <div className="gallery__slide" key={index}>
            <Slide
              slide={current}
              name={product.name}
              eager={index === 0}
              failed={failed.has(index)}
              onError={() => markFailed(index)}
            />
          </div>
        )}

        {count > 1 && (
          <>
            <button type="button" className="gallery__nav gallery__nav--prev" onClick={() => go(-1)} aria-label="Foto sebelumnya">
              ‹
            </button>
            <button type="button" className="gallery__nav gallery__nav--next" onClick={() => go(1)} aria-label="Foto berikutnya">
              ›
            </button>
            <p className="gallery__count" aria-live="polite">
              {index + 1} / {count}
            </p>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="gallery__thumbs" aria-label="Pilih foto produk">
          {slides.map((s, i) => (
            <li key={s.src}>
              <button
                type="button"
                className={`gallery__thumb${i === index ? " is-active" : ""}`}
                onClick={() => setIndex(i)}
                aria-label={`Foto ${i + 1} dari ${count}`}
                aria-current={i === index ? "true" : undefined}
              >
                {failed.has(i) ? (
                  <span className="gallery__thumb-fail" aria-hidden="true">
                    –
                  </span>
                ) : (
                  <img
                    src={s.fallback ?? s.src}
                    alt=""
                    width="160"
                    height="120"
                    loading="lazy"
                    decoding="async"
                    onError={() => markFailed(i)}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {count === 1 && product.imageLicense && (
        <p className="gallery__note">
          Hanya satu foto tersedia untuk model ini. Foto contoh beresolusi rendah; sumber dan izin pemakaiannya belum diverifikasi.
        </p>
      )}
      {count === 0 && <p className="gallery__note">Foto berlisensi akan ditambahkan. Kami tidak memakai foto AI atau foto model lain.</p>}
    </div>
  )
}
