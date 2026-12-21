import { siteConfig, absoluteUrl } from "../data/siteConfig.js"

// Mengatur tag <head> untuk halaman yang sedang dibuka: judul, deskripsi, Open Graph, Twitter,
// canonical, robots, dan data terstruktur (JSON-LD). Setiap pemanggilan menulis SEMUA nilai dari awal,
// jadi sisa nilai dari halaman sebelumnya tidak pernah tertinggal.
// Canonical, og:url, og:image hanya dibuat bila domain sudah diisi (VITE_SITE_URL).
function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (content == null || content === "") {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute("content", content)
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!href) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement("link")
    el.setAttribute("rel", rel)
    document.head.appendChild(el)
  }
  el.setAttribute("href", href)
}

export function applySeo({ title, description, path, image, jsonLd, noindex = false }) {
  document.title = title
  upsertMeta("name", "description", description)
  upsertMeta("property", "og:title", title)
  upsertMeta("property", "og:description", description)
  upsertMeta("name", "twitter:title", title)
  upsertMeta("name", "twitter:description", description)

  const url = path ? absoluteUrl(path) : ""
  const img = image ? absoluteUrl(image) : ""
  upsertLink("canonical", noindex ? "" : url)
  upsertMeta("property", "og:url", noindex ? "" : url)
  upsertMeta("property", "og:image", img)
  upsertMeta("name", "twitter:image", img)
  upsertMeta("name", "twitter:card", img ? "summary_large_image" : "summary")
  upsertMeta("name", "robots", noindex ? "noindex, nofollow" : "")

  let ld = document.getElementById("soleverse-jsonld")
  if (!jsonLd) {
    ld?.remove()
  } else {
    if (!ld) {
      ld = document.createElement("script")
      ld.id = "soleverse-jsonld"
      ld.type = "application/ld+json"
      document.head.appendChild(ld)
    }
    ld.textContent = JSON.stringify(jsonLd)
  }
  document.documentElement.lang = siteConfig.language
}
