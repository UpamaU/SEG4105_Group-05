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
    'border border-orange bg-linear-to-b from-[#cb6a47] to-[#a2472e] text-white shadow-[0_8px_18px_rgba(143,63,39,0.16)] active:scale-[0.98]',
  secondary:
    'border border-orange bg-transparent text-orange-dark',
  danger:
    'border border-[#e4b9ae] bg-transparent text-[#a34c39]',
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
      className={`inline-flex w-full items-center justify-center gap-2 rounded-[14px] px-[17px] py-3.5 text-[13px] font-bold transition-[transform,background,opacity] duration-200 disabled:opacity-45 ${variantClass[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
