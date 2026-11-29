import { Check, Copy, LoaderCircle, Play, RotateCcw } from 'lucide-react'
import IconButton from './IconButton.tsx'
import { useClipboard } from '../hooks/useClipboard.ts'
import './EditorToolbar.css'

type EditorToolbarProps = {
  fileName: string
  languageId: string
  source: string
  running: boolean
  canRun: boolean
  shortcut: string
  onReset: () => void
  onRun: () => void
}

export default function EditorToolbar({
  fileName,
  languageId,
  source,
  running,
  canRun,
  shortcut,
  onReset,
  onRun,
}: EditorToolbarProps) {
  const clipboard = useClipboard()
  const copyLabel =
    clipboard.state === 'copied' ? 'Copied' : clipboard.state === 'failed' ? 'Copy failed' : 'Copy code'
  const copyIcon = clipboard.state === 'copied' ? Check : Copy
  const runTitle = running ? 'Running' : canRun ? `Run code (${shortcut})` : 'Enter some code before running'

  return (
    <div className="toolbar">
      <div className="toolbar-title">
        <span className={`file-dot file-dot-${languageId}`} aria-hidden="true" />
        <span className="file-name">{fileName}</span>
      </div>
      <div className="toolbar-actions">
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
