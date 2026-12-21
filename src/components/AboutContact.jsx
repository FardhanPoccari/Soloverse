import CopyButton from "./CopyButton.jsx"
import { ArrowUpRightIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./Icons.jsx"
import { storeConfig } from "../data/storeConfig.js"

// Blok "Hubungi Kami" di Tentang Kami. Semua data dari storeConfig.contact; kartu kosong disembunyikan.
// Email -> mailto, telepon -> tel (plus Chat WhatsApp), alamat -> Google Maps (tab baru). Tanpa data karangan.
export default function AboutContact() {
  const c = storeConfig.contact ?? {}
  const address = (c.addressLines ?? []).filter(Boolean)
  const addressText = address.join(", ")
  const mapQuery = encodeURIComponent(c.mapQuery || addressText)
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`
  const embedUrl = `https://www.google.com/maps?q=${mapQuery}&output=embed`
  const subject = encodeURIComponent(`Pertanyaan ${storeConfig.storeName}`)
  if (!c.email && !c.phoneIntl && !addressText) return null

  return (
    <div className="contact" aria-labelledby="contact-title">
      <h3 id="contact-title" className="contact__title">
        HUBUNGI KAMI
      </h3>
      <ul className="contact__grid">
        {c.email && (
          <li className="ccard">
            <a className="ccard__link" href={`mailto:${c.email}?subject=${subject}`} aria-label={`Kirim email ke ${c.email}`}>
              <span className="ccard__icon"><MailIcon /></span>
              <span className="ccard__label">EMAIL</span>
              <span className="ccard__value">{c.email}</span>
              <span className="ccard__go" aria-hidden="true"><ArrowUpRightIcon /></span>
            </a>
            <div className="ccard__tools">
              <CopyButton text={c.email} label="SALIN" doneLabel="TERSALIN" className="line__remove" />
            </div>
          </li>
        )}
        {c.phoneIntl && (
          <li className="ccard">
            <a className="ccard__link" href={`tel:+${c.phoneIntl}`} aria-label={`Telepon ${c.phoneDisplay}`}>
              <span className="ccard__icon"><PhoneIcon /></span>
              <span className="ccard__label">TELEPON</span>
              <span className="ccard__value">{c.phoneDisplay}</span>
              <span className="ccard__go" aria-hidden="true"><ArrowUpRightIcon /></span>
            </a>
            <div className="ccard__tools">
              <a className="line__remove ccard__wa" href={`https://wa.me/${c.phoneIntl}`} target="_blank" rel="noopener noreferrer" aria-label={`Chat WhatsApp ke ${c.phoneDisplay} (tab baru)`}>
                <WhatsAppIcon /> Chat WhatsApp
              </a>
              <CopyButton text={c.phoneDisplay} label="SALIN" doneLabel="TERSALIN" className="line__remove" />
            </div>
          </li>
        )}
        {addressText && (
          <li className="ccard">
            <a className="ccard__link" href={mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={`Buka alamat di Google Maps (tab baru): ${addressText}`}>
              <span className="ccard__icon"><PinIcon /></span>
              <span className="ccard__label">ALAMAT</span>
              <span className="ccard__value">
                {address.map((l) => (
                  <span key={l} className="ccard__line">{l}</span>
                ))}
              </span>
              <span className="ccard__go" aria-hidden="true"><ArrowUpRightIcon /></span>
            </a>
            <div className="ccard__tools">
              <CopyButton text={addressText} label="SALIN" doneLabel="TERSALIN" className="line__remove" />
            </div>
          </li>
        )}
      </ul>

      {addressText && (
        <div className="contact__map">
          <iframe
            title={`Peta lokasi: ${addressText}`}
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <a className="contact__maplink" href={mapsUrl} target="_blank" rel="noopener noreferrer">
            Buka di Google Maps <ArrowUpRightIcon />
          </a>
        </div>
      )}
      <p className="contact__note">Pembayaran dan ongkos kirim dikonfirmasi admin lewat WhatsApp. Peta dari Google Maps hanya menampilkan pencarian alamat di atas.</p>
    </div>
  )
}
