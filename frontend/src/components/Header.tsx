import type { EditorLanguage } from '../constants/examples.ts'
import { getApiBaseUrl } from '../services/api.ts'
import type { ConnectionState } from '../types/api.ts'
import LanguageSelect from './LanguageSelect.tsx'
import './Header.css'

type HeaderProps = {
  connection: ConnectionState
  languages: EditorLanguage[]
  languageId: string
  onLanguageChange: (languageId: string) => void
  languageDisabled?: boolean
}

const CONNECTION_LABEL: Record<ConnectionState, string> = {
  checking: 'Connecting',
  online: 'Connected',
  offline: 'Offline',
}

export default function Header({
  connection,
  languages,
  languageId,
  onLanguageChange,
  languageDisabled = false,
}: HeaderProps) {
  const baseUrl = getApiBaseUrl()
  const title =
    connection === 'online'
      ? `Connected to ${baseUrl}`
      : connection === 'checking'
        ? `Contacting ${baseUrl}`
        : `Cannot reach ${baseUrl}`

  return (
    <header className="header">
      <div className="brand">
        <LogoMark />
        <div className="brand-copy">
          <div className="brand-line">
            <h1>CloudCode</h1>
            <span className="brand-pill">Sandbox</span>
          </div>
        </div>
      </div>
      <LanguageSelect
        languages={languages}
        value={languageId}
        onChange={onLanguageChange}
        disabled={languageDisabled}
      />
      <p className={`connection connection-${connection}`} title={title} aria-live="polite">
        <span className="connection-dot" aria-hidden="true" />
        {CONNECTION_LABEL[connection]}
      </p>
    </header>
  )
}

function LogoMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="cloudcode-logo" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8eb6ff" />
          <stop offset="1" stopColor="#2fbe86" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#cloudcode-logo)" />
      <path
        d="M10 12.5 6.5 16 10 19.5"
        fill="none"
        stroke="#04140f"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 12.5 25.5 16 22 19.5"
        fill="none"
        stroke="#04140f"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M18 10.5 14 21.5" fill="none" stroke="#04140f" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
