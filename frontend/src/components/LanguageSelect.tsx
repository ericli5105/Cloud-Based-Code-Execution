import { ChevronDown, Code } from 'lucide-react'
import type { EditorLanguage } from '../constants/examples.ts'
import './LanguageSelect.css'

type LanguageSelectProps = {
  languages: EditorLanguage[]
  value: string
  onChange: (languageId: string) => void
  disabled?: boolean
}

export default function LanguageSelect({
  languages,
  value,
  onChange,
  disabled = false,
}: LanguageSelectProps) {
  return (
    <label className="language-select">
      <span className="visually-hidden">Language</span>
      <Code size={16} strokeWidth={1.9} aria-hidden="true" />
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        {languages.map((language) => (
          <option key={language.id} value={language.id}>
            {language.executable ? language.name : `${language.name} — Coming soon`}
          </option>
        ))}
      </select>
      <ChevronDown className="language-chevron" size={15} strokeWidth={2} aria-hidden="true" />
    </label>
  )
}
