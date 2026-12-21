import { BanIcon, BoxIcon, CheckIcon, ClipboardIcon, ClockIcon, FlagIcon, InfoIcon, TruckIcon } from "./Icons.jsx"
import { buildTimeline, formatOrderDate } from "../utils/orders.js"

const ICONS = { clipboard: ClipboardIcon, clock: ClockIcon, check: CheckIcon, box: BoxIcon, truck: TruckIcon, flag: FlagIcon, ban: BanIcon }
const STATE_TEXT = { done: "Tercatat", active: "Sedang berjalan", pending: "Belum dimulai", cancelled: "Dibatalkan" }

// Timeline status pesanan. HANYA tampilan dari status yang tersimpan di browser ini.
// Tahap 3 sampai 6 hanya ikut maju jika pengunjung mencatatnya manual; situs tidak tahu kabar asli dari admin.
export default function OrderTimeline({ order }) {
  const { steps, cancelled } = buildTimeline(order)
  return (
    <div className={`otl${cancelled ? " is-cancelled" : ""}`}>
      <ol className="otl__list" aria-label={`Timeline status pesanan ${order.id}`}>
        {steps.map((st) => {
          const Icon = ICONS[st.icon] ?? ClockIcon
          return (
            <li key={st.id} className={`otl__step is-${st.state}`} aria-current={st.state === "active" ? "step" : undefined}>
              <span className="otl__dot" aria-hidden="true">
                {st.state === "done" ? <CheckIcon /> : <Icon />}
              </span>
              <span className="otl__body">
                <strong>{st.label}</strong>
                <small className="otl__state">{STATE_TEXT[st.state]}</small>
                {st.at && <time dateTime={st.at}>{formatOrderDate(st.at)}</time>}
                <span className="otl__note">{st.note}</span>
              </span>
            </li>
          )
        })}
      </ol>
      <p className="otl__local" role="note">
        <InfoIcon />
        <span>
          Pelacakan ini hanya <strong>status lokal</strong> di browser kamu dan belum tersinkron dengan admin. Situs tidak mengubahnya menjadi dikonfirmasi, diproses, dikirim, atau selesai tanpa kamu mencatatnya.
        </span>
      </p>
    </div>
  )
}
