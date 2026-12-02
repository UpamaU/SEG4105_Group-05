/**
 * Shared text field styles matching the Gather visual system.
 */
import type { InputHTMLAttributes, ReactNode } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: ReactNode
  hint?: ReactNode
}

/** Renders a labeled text input with Gather focus treatment. */
export function Input({
  label,
  hint,
  id,
  className = '',
  ...props
}: InputProps) {
  const inputId = id ?? (typeof label === 'string' ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <label className="grid gap-2 text-[11px] font-bold text-[#6f6259]">
      {(label || hint) && (
        <span className="flex items-baseline justify-between gap-2">
          {label && <span>{label}</span>}
          {hint && <em className="text-[8px] font-medium not-italic text-[#a6978d]">{hint}</em>}
        </span>
      )}
      <input
        id={inputId}
        className={`w-full rounded-[14px] border border-orange/35 bg-white/90 px-3.5 py-3.5 text-[13px] font-normal text-ink outline-none shadow-[0_7px_20px_rgba(99,59,46,0.055)] placeholder:text-[#a0a5b1] focus:border-orange focus:shadow-[0_0_0_3px_rgba(198,124,78,0.1)] ${className}`}
        {...props}
      />
    </label>
  )
}
