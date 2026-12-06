import { CircleCheck, CircleExclamationPoint, CircleX, Terminal, type LucideIcon } from 'lucide-react'
import { describeStatus, type StatusTone } from '../constants/status.ts'
import './StatusBadge.css'

type StatusBadgeProps = {
  status: string
  stderr?: string
  timeoutSeconds?: number
}

const TONE_ICONS: Record<StatusTone, LucideIcon> = {
  success: CircleCheck,
  danger: CircleX,
  warning: CircleExclamationPoint,
  neutral: Terminal,
}

export default function StatusBadge({ status, stderr, timeoutSeconds }: StatusBadgeProps) {
  const presentation = describeStatus(status, { stderr, timeoutSeconds })
  const Icon = TONE_ICONS[presentation.tone]

  return (
    <span className={`status-badge status-badge-${presentation.tone}`}>
      <Icon size={15} strokeWidth={2} aria-hidden="true" />
      <span>{presentation.label}</span>
      {presentation.label !== status ? <code>{status}</code> : null}
    </span>
  )
}
