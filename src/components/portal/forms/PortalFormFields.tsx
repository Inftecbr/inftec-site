import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'

const fieldClass =
  'w-full rounded-lg border border-border bg-bg-secondary portal-input-density text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-data/30'

export function PortalField({
  label,
  hint,
  error,
  children,
}: {
  label: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-text-primary">{label}</span>
      {hint ? <span className="block text-xs text-text-muted mt-0.5">{hint}</span> : null}
      <div className="portal-field-mt">{children}</div>
      {error ? <p className="mt-1 text-xs text-warning">{error}</p> : null}
    </label>
  )
}

/** Quantidades aceitam só algarismos; valores, também ponto e vírgula. */
const REFUSED: Partial<Record<string, RegExp>> = { numeric: /\D/g, decimal: /[^\d.,]/g }

export function PortalInput({ onChange, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const refused = REFUSED[props.inputMode ?? '']
  const change: InputHTMLAttributes<HTMLInputElement>['onChange'] = (e) => {
    if (refused) e.target.value = e.target.value.replace(refused, '')
    onChange?.(e)
  }
  return <input {...props} onChange={onChange && change} className={`${fieldClass} ${props.className ?? ''}`} />
}

export function PortalTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${fieldClass} min-h-[88px] ${props.className ?? ''}`} />
}

export function PortalSelect({
  options,
  ...props
}: InputHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  return (
    <select {...props} className={`${fieldClass} ${props.className ?? ''}`}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
