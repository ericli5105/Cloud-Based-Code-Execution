import { Cpu, MemoryStick, Timer, WifiOff, type LucideIcon } from 'lucide-react'
import { sandboxLimitsFor, type SandboxLimitId } from '../constants/sandbox.ts'
import './ResourceLimits.css'

type ResourceLimitsProps = {
  languageId: string
  shortcut: string
}

const LIMIT_ICONS: Record<SandboxLimitId, LucideIcon> = {
  memory: MemoryStick,
  cpu: Cpu,
  timeout: Timer,
  network: WifiOff,
}

export default function ResourceLimits({ languageId, shortcut }: ResourceLimitsProps) {
  const limits = sandboxLimitsFor(languageId)

  return (
    <footer className="statusbar">
      <span className="statusbar-label">Sandbox</span>
      <ul className="limits">
        {limits.map((limit) => {
          const Icon = LIMIT_ICONS[limit.id]
          return (
            <li key={limit.id} title={limit.detail}>
              <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
              <span>{limit.label}</span>
            </li>
          )
        })}
      </ul>
      <p className="statusbar-shortcut">{shortcut} to run</p>
    </footer>
  )
}
