import type { LucideIcon } from 'lucide-react'

type IconButtonProps = {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
  tone?: 'default' | 'success' | 'danger'
}

export default function IconButton({
  icon: Icon,
  label,
  onClick,
  disabled = false,
  tone = 'default',
}: IconButtonProps) {
  return (
    <button
      type="button"
      className={`icon-button icon-button-${tone}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}
