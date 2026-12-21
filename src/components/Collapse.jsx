// Akordeon halus: tinggi dianimasikan lewat grid-template-rows (tanpa JS pengukur). Konten yang tertutup tidak bisa difokus.
export default function Collapse({ open, id, children }) {
  return (
    <div id={id} className={`collapse${open ? " is-open" : ""}`} inert={!open}>
      <div className="collapse__inner">{children}</div>
    </div>
  )
}
