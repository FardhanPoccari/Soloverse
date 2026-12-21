import { useState } from "react"
import { CheckIcon, CopyIcon } from "./Icons.jsx"

// Tombol salin teks (kode pesanan). Memakai Clipboard API, dengan cadangan execCommand.
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const area = document.createElement("textarea")
      area.value = text
      area.setAttribute("readonly", "")
      area.style.cssText = "position:fixed;opacity:0"
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand("copy")
      document.body.removeChild(area)
      return ok
    } catch {
      return false
    }
  }
}

export default function CopyButton({ text, label = "SALIN", doneLabel = "TERSALIN", className = "btn btn--ghost btn--sm" }) {
  const [state, setState] = useState(null) // null | "ok" | "fail"
  const onClick = async () => {
    setState((await copyText(text)) ? "ok" : "fail")
    setTimeout(() => setState(null), 2500)
  }
  return (
    <>
      <button type="button" className={`${className} copybtn${state === "ok" ? " is-done" : ""}`} onClick={onClick}>
        {state === "ok" ? <CheckIcon /> : <CopyIcon />}
        {state === "ok" ? doneLabel : label}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state === "ok" && "Tersalin."}
        {state === "fail" && "Gagal menyalin. Salin manual."}
      </span>
    </>
  )
}
