import type { LucideIcon } from 'lucide-react'
import './IconButton.css'

type IconButtonProps = {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
  tone?: 'default' | 'success' | 'danger'
  compact?: boolean
  pressed?: boolean
}

export default function IconButton({
  icon: Icon,
  label,
  onClick,
  disabled = false,
  tone = 'default',
  compact = false,
  pressed,
}: IconButtonProps) {
  const className = compact
    ? `icon-button icon-button-${tone} icon-button-compact`
    : `icon-button icon-button-${tone}`

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      title={compact ? undefined : label}
    >
      <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}
