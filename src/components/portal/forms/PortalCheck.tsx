export default function PortalCheck({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string
  hint?: string
  checked: boolean
  disabled?: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex items-start gap-2 text-sm text-text-secondary">
      <input
        type="checkbox"
        className="mt-1"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        <span className="text-text-primary">{label}</span>
        {hint ? <span className="block font-mono text-[10px] text-text-muted">{hint}</span> : null}
      </span>
    </label>
  )
}
