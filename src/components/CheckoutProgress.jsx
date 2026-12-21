import { CheckIcon } from "./Icons.jsx"

const STEPS = ["KERANJANG", "DATA DIRI", "TINJAU", "SELESAI"]

// Indikator langkah 01 KERANJANG, 02 DATA DIRI, 03 TINJAU, 04 SELESAI. current = 1..4.
// Garis progres terisi sesuai langkah dan bergerak halus (transition width).
export default function CheckoutProgress({ current }) {
  const pct = ((current - 1) / (STEPS.length - 1)) * 100
  return (
    <div className="cprog" style={{ "--p": `${pct}%` }}>
      <span className="cprog__track" aria-hidden="true">
        <span className="cprog__fill" />
      </span>
      <ol className="cprog__list" aria-label="Langkah checkout">
        {STEPS.map((label, i) => {
          const n = i + 1
          const state = n < current ? "is-done" : n === current ? "is-current" : ""
          return (
            <li key={label} className={`cprog__step ${state}`} aria-current={n === current ? "step" : undefined}>
              <span className="cprog__no">{n < current ? <CheckIcon /> : String(n).padStart(2, "0")}</span>
              <span className="cprog__label">{label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
