import { Minus, Plus, Settings2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { MAX_FONT_SIZE, MIN_FONT_SIZE, type EditorSettings } from '../types/editor.ts'
import './EditorSettings.css'

type EditorSettingsProps = {
  settings: EditorSettings
  languageTabSize: number
  onChange: (patch: Partial<EditorSettings>) => void
}

const TAB_SIZES = [2, 4, 8] as const

export default function EditorSettings({ settings, languageTabSize, onChange }: EditorSettingsProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    const trigger = triggerRef.current
    panel?.querySelector<HTMLElement>('button')?.focus()

    function onPointer(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
    }

    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }

    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey, true)
      trigger?.focus()
    }
  }, [open])

  return (
    <div className="settings">
      <button
        ref={triggerRef}
        type="button"
        className="icon-button icon-button-compact"
        aria-label="Editor settings"
        aria-expanded={open}
        aria-controls="editor-settings"
        onClick={() => setOpen((current) => !current)}
      >
        <Settings2 size={16} strokeWidth={1.9} aria-hidden="true" />
        <span>Editor settings</span>
      </button>
      {open ? (
        <div
          ref={panelRef}
          id="editor-settings"
          className="settings-panel"
          role="dialog"
          aria-label="Editor settings"
        >
          <div className="settings-row">
            <span id="theme-label">Theme</span>
            <div className="segmented" role="radiogroup" aria-labelledby="theme-label">
              <button
                type="button"
                role="radio"
                aria-checked={settings.theme === 'dark'}
                onClick={() => onChange({ theme: 'dark' })}
              >
                Dark
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={settings.theme === 'light'}
                onClick={() => onChange({ theme: 'light' })}
              >
                Light
              </button>
            </div>
          </div>
          <div className="settings-row">
            <span id="font-label">Font size</span>
            <div className="stepper" role="group" aria-labelledby="font-label">
              <button
                type="button"
                aria-label="Decrease font size"
                disabled={settings.fontSize <= MIN_FONT_SIZE}
                onClick={() => onChange({ fontSize: settings.fontSize - 1 })}
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <span>{settings.fontSize}px</span>
              <button
                type="button"
                aria-label="Increase font size"
                disabled={settings.fontSize >= MAX_FONT_SIZE}
                onClick={() => onChange({ fontSize: settings.fontSize + 1 })}
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="settings-row">
            <span id="tab-label">Tab size</span>
            <div className="segmented" role="radiogroup" aria-labelledby="tab-label">
              <button
                type="button"
                role="radio"
                aria-checked={settings.tabSize === null}
                onClick={() => onChange({ tabSize: null })}
              >
                Auto ({languageTabSize})
              </button>
              {TAB_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={settings.tabSize === size}
                  onClick={() => onChange({ tabSize: size })}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="switch-row"
            aria-pressed={settings.wordWrap}
            onClick={() => onChange({ wordWrap: !settings.wordWrap })}
          >
            <span>Word wrap</span>
            <span className={settings.wordWrap ? 'switch is-on' : 'switch'} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="switch-row"
            aria-pressed={settings.minimap}
            onClick={() => onChange({ minimap: !settings.minimap })}
          >
            <span>Minimap</span>
            <span className={settings.minimap ? 'switch is-on' : 'switch'} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
