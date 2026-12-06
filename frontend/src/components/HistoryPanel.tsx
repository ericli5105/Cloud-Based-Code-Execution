import { History, RotateCcw, Trash2 } from 'lucide-react'
import { sandboxProfile } from '../constants/sandbox.ts'
import { describeStatus, displayStderr } from '../constants/status.ts'
import type { HistoryEntry } from '../types/history.ts'
import { formatExecutionTime, formatExitCode, formatTimestamp } from '../utils/format.ts'
import './HistoryPanel.css'

type HistoryPanelProps = {
  entries: HistoryEntry[]
  onRestore: (entry: HistoryEntry) => void
  onClear: () => void
}

export default function HistoryPanel({ entries, onRestore, onClear }: HistoryPanelProps) {
  if (entries.length === 0) {
    return (
      <div className="output-empty">
        <History size={28} aria-hidden="true" />
        <h3>No executions yet</h3>
        <p>Finished runs are saved in this browser, up to 20. Restoring a run loads its source back into the editor.</p>
      </div>
    )
  }

  return (
    <div className="history">
      <div className="history-bar">
        <p>{entries.length} saved {entries.length === 1 ? 'run' : 'runs'} · 20 max</p>
        <button type="button" className="history-clear" onClick={onClear}>
          <Trash2 size={14} aria-hidden="true" />
          Clear history
        </button>
      </div>
      <ol className="history-list">
        {entries.map((entry) => {
          const presentation = describeStatus(entry.status, {
            stderr: entry.stderr,
            timeoutSeconds: sandboxProfile(entry.languageId).timeoutSeconds,
          })
          const stderr = displayStderr(entry.status, entry.stderr)
          return (
            <li key={entry.id} className="history-item">
              <div className="history-top">
                <span className={`history-status history-status-${presentation.tone}`}>{presentation.label}</span>
                <span className="history-language">{entry.languageName}</span>
                <time dateTime={entry.createdAt}>{formatTimestamp(entry.createdAt)}</time>
              </div>
              <p className="history-preview">{outputPreview(entry.stdout, stderr)}</p>
              <dl className="history-metrics">
                <div>
                  <dt>Time</dt>
                  <dd>{formatExecutionTime(entry.executionTime)}</dd>
                </div>
                <div>
                  <dt>Exit</dt>
                  <dd>{formatExitCode(entry.exitCode)}</dd>
                </div>
              </dl>
              <details className="history-output">
                <summary>Output</summary>
                <h4>stdout</h4>
                <pre>{entry.stdout.length > 0 ? entry.stdout : 'No stdout'}</pre>
                <h4>stderr</h4>
                <pre>{stderr.length > 0 ? stderr : 'No stderr'}</pre>
              </details>
              <button type="button" className="history-restore" onClick={() => onRestore(entry)}>
                <RotateCcw size={14} aria-hidden="true" />
                Restore code
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function outputPreview(stdout: string, stderr: string): string {
  const text = stdout.trim() || stderr.trim()
  if (text.length === 0) return 'No output'
  const line = text.split('\n')[0] ?? ''
  return line.length > 96 ? `${line.slice(0, 93)}...` : line
}
