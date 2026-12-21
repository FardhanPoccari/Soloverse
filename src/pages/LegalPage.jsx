import { Fragment } from "react"
import { Link } from "react-router"
import { useDocumentTitle } from "../hooks/useDocumentTitle.js"
import { TODO, legalPages } from "../data/legalPages.js"
import NotFound from "./NotFound.jsx"

// Teks yang memuat tanda [ISI DATA TOKO] ditandai agar pemilik toko mudah menemukannya.
function Text({ children }) {
  const parts = String(children).split(TODO)
  return parts.map((part, i) => (
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 && <mark className="legal__todo">{TODO}</mark>}
    </Fragment>
  ))
}

const OTHER = [
  { slug: "kebijakan-privasi", label: "Kebijakan Privasi" },
  { slug: "syarat-ketentuan", label: "Syarat & Ketentuan" },
  { slug: "pengembalian", label: "Pengembalian" },
]

// Halaman publik: /kebijakan-privasi, /syarat-ketentuan, /pengembalian (isi di data/legalPages.js).
export default function LegalPage({ slug }) {
  const page = legalPages[slug]
  useDocumentTitle(page?.title ?? "SOLEVERSE", page?.description ?? "", { path: page?.path })
  if (!page) return <NotFound />

  return (
    <main id="main" className="legal">
      <div className="legal__inner">
        <p className="eyebrow">INFORMASI</p>
        <h1 className="legal__title">{page.heading}</h1>
        <p className="legal__updated">
          Terakhir diperbarui: <Text>{page.updated}</Text>
        </p>

        {page.sections.map((s) => (
          <section key={s.heading} className="legal__section">
            <h2>{s.heading}</h2>
            {s.paragraphs?.map((p) => (
              <p key={p}>
                <Text>{p}</Text>
              </p>
            ))}
            {s.items && (
              <ul>
                {s.items.map((it) => (
                  <li key={it}>
                    <Text>{it}</Text>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <nav className="legal__more" aria-label="Halaman informasi lain">
          {OTHER.filter((o) => o.slug !== slug).map((o) => (
            <Link key={o.slug} to={legalPages[o.slug].path}>
              {o.label}
            </Link>
          ))}
          <Link to="/">Kembali ke beranda</Link>
        </nav>
      </div>
    </main>
  )
}
