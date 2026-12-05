import { Check, Copy, Download, LoaderCircle, Maximize2, Minimize2, Play, RotateCcw, Upload } from 'lucide-react'
import { useRef } from 'react'
import type { EditorSettings } from '../types/editor.ts'
import { useClipboard } from '../hooks/useClipboard.ts'
import { UPLOAD_ACCEPT } from '../constants/examples.ts'
import EditorSettingsPanel from './EditorSettings.tsx'
import IconButton from './IconButton.tsx'
import './EditorToolbar.css'

type EditorToolbarProps = {
  fileName: string
  languageId: string
  source: string
  running: boolean
  canRun: boolean
  executable: boolean
  shortcut: string
  settings: EditorSettings
  languageTabSize: number
  editorExpanded: boolean
  onReset: () => void
  onRun: () => void
  onUpload: (file: File) => void
  onDownload: () => void
  onSettingsChange: (patch: Partial<EditorSettings>) => void
  onToggleExpanded: () => void
}

export default function EditorToolbar({
  fileName,
  languageId,
  source,
  running,
  canRun,
  executable,
  shortcut,
  settings,
  languageTabSize,
  editorExpanded,
  onReset,
  onRun,
  onUpload,
  onDownload,
  onSettingsChange,
  onToggleExpanded,
}: EditorToolbarProps) {
  const clipboard = useClipboard()
  const uploadRef = useRef<HTMLInputElement>(null)
  const copyLabel =
    clipboard.state === 'copied' ? 'Copied' : clipboard.state === 'failed' ? 'Copy failed' : 'Copy code'
  const copyIcon = clipboard.state === 'copied' ? Check : Copy
  const runTitle = running
    ? 'Running'
    : !executable
      ? 'Coming soon — the execution service cannot run this language yet'
      : canRun
        ? `Run code (${shortcut})`
        : 'Enter some code before running'

  return (
    <div className="toolbar">
      <div className="toolbar-title">
        <span className={`file-dot file-dot-${languageId}`} aria-hidden="true" />
        <span className="file-name">{fileName}</span>
        {executable ? null : <span className="soon-chip">Coming soon</span>}
      </div>
      <div className="toolbar-actions">
        <input
          ref={uploadRef}
          className="visually-hidden"
          type="file"
          accept={UPLOAD_ACCEPT}
          aria-label="Upload source file"
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) onUpload(file)
          }}
        />
        <IconButton
          compact
          icon={Upload}
          label="Upload file"
          disabled={running}
          onClick={() => uploadRef.current?.click()}
        />
        <IconButton
          compact
          icon={Download}
          label="Download file"
          disabled={source.length === 0}
          onClick={onDownload}
        />
        <EditorSettingsPanel settings={settings} languageTabSize={languageTabSize} onChange={onSettingsChange} />
        <IconButton
          compact
          icon={editorExpanded ? Minimize2 : Maximize2}
          label={editorExpanded ? 'Exit fullscreen' : 'Fullscreen editor'}
          pressed={editorExpanded}
          onClick={onToggleExpanded}
        />
        <IconButton icon={RotateCcw} label="Reset code" onClick={onReset} disabled={running} />
        <IconButton
          icon={copyIcon}
          label={copyLabel}
          onClick={() => {
            void clipboard.copy(source)
          }}
          disabled={source.length === 0}
          tone={clipboard.state === 'copied' ? 'success' : clipboard.state === 'failed' ? 'danger' : 'default'}
        />
        <button
          type="button"
          className={running ? 'run-button is-running' : 'run-button'}
          onClick={onRun}
          disabled={running || !canRun}
          aria-busy={running}
          aria-keyshortcuts="Control+Enter Meta+Enter"
          title={runTitle}
        >
          {running ? (
            <LoaderCircle className="spin" size={16} aria-hidden="true" />
          ) : (
            <Play size={15} fill="currentColor" aria-hidden="true" />
          )}
          <span>{running ? 'Running' : 'Run'}</span>
          {running ? null : <kbd>{shortcut}</kbd>}
        </button>
      </div>
    </div>
  )
}
