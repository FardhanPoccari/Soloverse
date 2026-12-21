import { PROVINCES } from "../data/provinces.js"
import { LIMITS } from "../utils/orders.js"

// Satu isian: label jelas, pesan kesalahan tepat di bawah kolom (aria-describedby), status valid/tidak.
function Field({ id, label, optional, error, valid, children, hint }) {
  return (
    <div className={`cfield${error ? " has-error" : ""}${valid ? " is-valid" : ""}`}>
      <label htmlFor={`ck-${id}`}>
        {label} {optional ? <em>opsional</em> : <span aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && <p className="cfield__hint">{hint}</p>}
      {error && (
        <p id={`ck-${id}-error`} className="cfield__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

// Langkah INFORMATION. Validasi berjalan langsung (setelah kolom disentuh atau saat lanjut) memakai utils/orders.js.
export default function CheckoutForm({ form, errors, touched, onChange, onBlur, onSubmit, children }) {
  const show = (k) => (touched[k] ? errors[k] : undefined)
  const props = (k, extra = {}) => ({
    id: `ck-${k}`,
    name: k,
    value: form[k],
    maxLength: LIMITS[k],
    onChange: onChange(k),
    onBlur: () => onBlur(k),
    "aria-invalid": Boolean(show(k)),
    "aria-describedby": show(k) ? `ck-${k}-error` : undefined,
    ...extra,
  })
  const valid = (k, required = true) => touched[k] && !errors[k] && (required || form[k])
  return (
    <form id="checkout-form" className="cform" onSubmit={onSubmit} noValidate>
      <section className="cform__section" aria-labelledby="ck-h-contact">
        <h2 id="ck-h-contact" className="cform__title">
          <span>01</span> Data pemesan
        </h2>
        <Field id="name" label="Nama lengkap" error={show("name")} valid={valid("name")}>
          <input {...props("name", { type: "text", autoComplete: "name", placeholder: "Nama sesuai penerima paket" })} />
        </Field>
        <div className="cform__pair">
          <Field id="phone" label="Nomor WhatsApp" error={show("phone")} valid={valid("phone")} hint="Admin menghubungimu lewat nomor ini.">
            <input {...props("phone", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "081234567890" })} />
          </Field>
          <Field id="email" label="Alamat Email" optional error={show("email")} valid={valid("email", false)}>
            <input {...props("email", { type: "email", autoComplete: "email", placeholder: "nama@email.com" })} />
          </Field>
        </div>
      </section>

      <section className="cform__section" aria-labelledby="ck-h-ship">
        <h2 id="ck-h-ship" className="cform__title">
          <span>02</span> Alamat pengiriman
        </h2>
        <Field id="address" label="Alamat lengkap" error={show("address")} valid={valid("address")}>
          <textarea {...props("address", { rows: 3, autoComplete: "street-address", placeholder: "Nama jalan, nomor rumah, RT/RW, patokan" })} />
        </Field>
        <div className="cform__pair">
          <Field id="province" label="Provinsi" error={show("province")} valid={valid("province")}>
            <select {...props("province", { autoComplete: "address-level1" })}>
              <option value="">Pilih provinsi</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>
          <Field id="city" label="Kota / kabupaten" error={show("city")} valid={valid("city")}>
            <input {...props("city", { type: "text", autoComplete: "address-level2", placeholder: "Contoh: Jakarta Selatan" })} />
          </Field>
        </div>
        <div className="cform__pair">
          <Field id="district" label="Kecamatan" error={show("district")} valid={valid("district")}>
            <input {...props("district", { type: "text", placeholder: "Contoh: Kebayoran Baru" })} />
          </Field>
          <Field id="postal" label="Kode pos" optional error={show("postal")} valid={valid("postal", false)}>
            <input {...props("postal", { type: "text", inputMode: "numeric", autoComplete: "postal-code", placeholder: "12345" })} />
          </Field>
        </div>
      </section>

      <section className="cform__section" aria-labelledby="ck-h-note">
        <h2 id="ck-h-note" className="cform__title">
          <span>03</span> Catatan pesanan
        </h2>
        <Field id="note" label="Catatan untuk penjual" optional error={show("note")} hint="Contoh: warna alternatif, jam penerimaan paket.">
          <textarea {...props("note", { rows: 3, placeholder: "Tulis catatan jika ada" })} />
        </Field>
      </section>

      <p className="cform__privacy">
        Data hanya disimpan di browser perangkat ini (localStorage), bukan database online. Tidak ada pembayaran online dan kami tidak meminta data kartu.
      </p>
      {children}
    </form>
  )
}
