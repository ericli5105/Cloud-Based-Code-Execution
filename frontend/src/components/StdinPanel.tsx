import { ChevronDown, Terminal } from 'lucide-react'
import { useState } from 'react'
import './StdinPanel.css'

type StdinPanelProps = {
  value: string
  onChange: (value: string) => void
}

export default function StdinPanel({ value, onChange }: StdinPanelProps) {
  const [open, setOpen] = useState(false)

  return (
    <section className="stdin">
      <button
        type="button"
        className="stdin-toggle"
        aria-expanded={open}
        aria-controls="stdin-panel"
        title="STDIN execution requires backend support. This text is not sent."
        onClick={() => setOpen((current) => !current)}
      >
        <ChevronDown className={open ? 'stdin-chevron is-open' : 'stdin-chevron'} size={16} aria-hidden="true" />
        <Terminal size={15} aria-hidden="true" />
        <span>STDIN</span>
        <span className="stdin-hint">Requires backend support · not sent</span>
      </button>
      {open ? (
        <div className="stdin-body" id="stdin-panel">
          <p className="stdin-note">
            STDIN execution requires backend support. This draft stays in the browser and is not included in
            the request. The current API accepts only language and code.
          </p>
          <label className="visually-hidden" htmlFor="stdin-input">
            Standard input draft
          </label>
          <textarea
            id="stdin-input"
            className="stdin-input"
            value={value}
            spellCheck={false}
            placeholder="Standard input for a future execution service"
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      ) : null}
    </section>
  )
}
