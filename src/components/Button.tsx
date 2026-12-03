/**
 * Shared button styles matching the Gather visual system.
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  children: ReactNode
}

const variantClass: Record<ButtonVariant, string> = {
  primary:
    'border border-orange bg-linear-to-b from-orange to-orange-dark text-white shadow-[0_8px_18px_rgba(143,63,39,0.16)] hover:brightness-95 active:scale-[0.98]',
  secondary:
    'border border-orange bg-transparent text-orange-dark',
  danger:
    'border border-transparent bg-danger text-white shadow-none hover:bg-danger-dark active:scale-[0.98] active:bg-danger-dark',
  ghost:
    'border border-transparent bg-transparent text-muted',
}

/** Renders a full-width action button with Gather variants. */
export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-[17px] py-4 text-[13px] font-bold transition-[transform,background,opacity,filter] duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${variantClass[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
