import { useState } from "react"
import { EyeIcon, EyeOffIcon } from "./Icons.jsx"

// Komponen input formulir akun: mendukung label, status opsional, valid/error, petunjuk, dan tombol lihat kata sandi.
export default function AccountFormField({
  id,
  label,
  type = "text",
  optional = false,
  error = "",
  valid = false,
  hint = "",
  children,
  ...inputProps
}) {
  const [showPass, setShowPass] = useState(false)
  const isPassword = type === "password"
  const resolvedType = isPassword && showPass ? "text" : type
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  return (
    <div className={`cfield${error ? " has-error" : ""}${valid ? " is-valid" : ""}`}>
      <label htmlFor={id}>
        {label} {optional ? <em>opsional</em> : <span aria-hidden="true">*</span>}
      </label>

      {children ? (
        children
      ) : (
        <div className={isPassword ? "afield__pass" : undefined}>
          <input
            id={id}
            type={resolvedType}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            {...inputProps}
          />
          {isPassword && (
            <button
              type="button"
              className="afield__eye"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              aria-pressed={showPass}
            >
              {showPass ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          )}
        </div>
      )}

      {hint && !error && (
        <p id={hintId} className="cfield__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="cfield__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
