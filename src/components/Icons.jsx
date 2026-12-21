// Ikon garis sederhana (SVG). Warna mengikuti teks sekitarnya.
const base = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
}

export const SearchIcon = () => (
  <svg {...base}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
)

export const HeartIcon = ({ filled = false }) => (
  <svg {...base} fill={filled ? "currentColor" : "none"}>
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.4a4.3 4.3 0 017.5 2.4C19.5 15.4 12 20 12 20z" />
  </svg>
)

export const BagIcon = () => (
  <svg {...base}>
    <path d="M5 8h14l-1 12H6L5 8z" />
    <path d="M9 8V6.5a3 3 0 016 0V8" />
  </svg>
)

export const ReceiptIcon = () => (
  <svg {...base}>
    <path d="M6 3h12v18l-2.5-1.6L13 21l-2.5-1.6L8 21l-2-1.3V3z" />
    <path d="M9 8h6M9 12h6M9 16h3" />
  </svg>
)

export const CloseIcon = () => (
  <svg {...base}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

export const PlusIcon = () => (
  <svg {...base} width={16} height={16}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const MinusIcon = () => (
  <svg {...base} width={16} height={16}>
    <path d="M5 12h14" />
  </svg>
)

export const TrashIcon = () => (
  <svg {...base} width={18} height={18}>
    <path d="M4 7h16M10 7V4.5h4V7M6.5 7l.9 12.5h9.2L17.5 7M10 11v5M14 11v5" />
  </svg>
)

// ---- Ikon tambahan untuk area transaksi (gaya garis yang sama) ----
const s16 = { ...base, width: 18, height: 18 }
export const CheckIcon = () => (
  <svg {...s16}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)
export const CopyIcon = () => (
  <svg {...s16}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 012-2h9" />
  </svg>
)
export const PrintIcon = () => (
  <svg {...s16}>
    <path d="M7 9V3.5h10V9M7 17H5a1.5 1.5 0 01-1.5-1.5v-5A1.5 1.5 0 015 9h14a1.5 1.5 0 011.5 1.5v5A1.5 1.5 0 0119 17h-2" />
    <rect x="7" y="14" width="10" height="6.5" rx="1" />
  </svg>
)
export const DownloadIcon = () => (
  <svg {...s16}>
    <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14" />
  </svg>
)
export const ClockIcon = () => (
  <svg {...s16}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
)
export const ClipboardIcon = () => (
  <svg {...s16}>
    <rect x="6" y="5" width="12" height="16" rx="2" />
    <path d="M9.5 5V3.8h5V5M9.5 11h5M9.5 15h3" />
  </svg>
)
export const BoxIcon = () => (
  <svg {...s16}>
    <path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z" />
    <path d="M3.5 7.5L12 12l8.5-4.5M12 12v9" />
  </svg>
)
export const TruckIcon = () => (
  <svg {...s16}>
    <path d="M2.5 6.5h10.5v10H2.5zM13 10h4.5l3 3.2v3.3H13" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="16.5" cy="17.5" r="1.8" />
  </svg>
)
export const FlagIcon = () => (
  <svg {...s16}>
    <path d="M6 21V4M6 5h11l-2 3.5L17 12H6" />
  </svg>
)
export const BanIcon = () => (
  <svg {...s16}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M6 6l12 12" />
  </svg>
)
export const UserIcon = () => (
  <svg {...s16}>
    <circle cx="12" cy="8.5" r="3.7" />
    <path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" />
  </svg>
)
export const PhoneIcon = () => (
  <svg {...s16}>
    <rect x="7" y="2.5" width="10" height="19" rx="2.2" />
    <path d="M11 18.5h2" />
  </svg>
)
export const PinIcon = () => (
  <svg {...s16}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
)
export const NoteIcon = () => (
  <svg {...s16}>
    <path d="M5 4h14v12l-4 4H5z" />
    <path d="M15 20v-4h4M8.5 9h7M8.5 13h4" />
  </svg>
)
export const ListIcon = () => (
  <svg {...s16}>
    <path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />
  </svg>
)
export const ReceiptSmallIcon = () => (
  <svg {...s16}>
    <path d="M6 3h12v18l-2.5-1.6L13 21l-2.5-1.6L8 21l-2-1.3V3z" />
    <path d="M9 8h6M9 12h6" />
  </svg>
)
export const ChevronIcon = () => (
  <svg {...s16}>
    <path d="M6 9.5l6 6 6-6" />
  </svg>
)
export const EditIcon = () => (
  <svg {...s16}>
    <path d="M4 20l1-4L16.5 4.5a2 2 0 013 3L8 19l-4 1z" />
  </svg>
)
export const InfoIcon = () => (
  <svg {...s16}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5M12 8h.01" />
  </svg>
)
export const ArrowLeftIcon = () => (
  <svg {...s16}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
)
export const RepeatIcon = () => (
  <svg {...s16}>
    <path d="M4 11V9a3 3 0 013-3h11M15 3l3 3-3 3M20 13v2a3 3 0 01-3 3H6M9 21l-3-3 3-3" />
  </svg>
)
export const WhatsAppIcon = () => (
  <svg {...s16}>
    <path d="M4 20l1.3-4.2A8 8 0 1112 20a8 8 0 01-3.7-.9L4 20z" />
    <path d="M9 9.2c.2 2.6 2.4 4.9 5.6 5.6l1-1.2-1.8-1-.8.7c-.9-.4-1.8-1.3-2.2-2.2l.7-.8-1-1.8L9 9.2z" />
  </svg>
)

export const MailIcon = () => (
  <svg {...s16}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
    <path d="M4 7l8 6 8-6" />
  </svg>
)
export const ArrowUpRightIcon = () => (
  <svg {...s16}>
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
)

export const EyeIcon = () => (
  <svg {...s16}>
    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
    <circle cx="12" cy="12" r="2.6" />
  </svg>
)

export const EyeOffIcon = () => (
  <svg {...s16}>
    <path d="M3 3l18 18M10.6 10.6a2.6 2.6 0 003.6 3.6M6.5 6.5C4.1 8.1 2.5 12 2.5 12s3.5 6 9.5 6c1.9 0 3.6-.5 5-1.3M9.9 6.2c.7-.1 1.4-.2 2.1-.2 6 0 9.5 6 9.5 6s-1 1.7-2.7 3.3" />
  </svg>
)

export const ShieldCheckIcon = () => (
  <svg {...s16}>
    <path d="M12 3l7 3v5c0 4.8-3 8.6-7 10-4-1.4-7-5.2-7-10V6l7-3z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
)

export const AlertCircleIcon = () => (
  <svg {...s16}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 8v4.5M12 15.8h.01" />
  </svg>
)

export const LogOutIcon = () => (
  <svg {...s16}>
    <path d="M10 4H5.5A1.5 1.5 0 004 5.5v13A1.5 1.5 0 005.5 20H10M15 16l4-4-4-4M19 12H9" />
  </svg>
)
