import {
  CircleExclamationPoint,
  Eraser,
  Copy,
  Check,
  History,
  LoaderCircle,
  SquareTerminal,
  Timer,
  WifiOff,
} from 'lucide-react'
import { type KeyboardEvent, type ReactNode } from 'react'
import { describeStatus } from '../constants/status.ts'
import { useClipboard } from '../hooks/useClipboard.ts'
import { serviceUnavailableMessage } from '../services/api.ts'
import type { ConnectionState, ExecutionResult, RequestFailure } from '../types/api.ts'
import { formatExecutionTime, formatExitCode, formatTranscript } from '../utils/format.ts'
import IconButton from './IconButton.tsx'
import StatusBadge from './StatusBadge.tsx'
import './OutputPanel.css'

type OutputPanelProps = {
  connection: ConnectionState
  running: boolean
  result: ExecutionResult | null
  failure: RequestFailure | null
  notice: string | null
  languageName: string | null
  shortcut: string
  panel: 'output' | 'history'
  historyCount: number
  stdin: ReactNode
  history: ReactNode
  heldInput: boolean
  onClear: () => void
  onPanelChange: (panel: 'output' | 'history') => void
}

export default function OutputPanel({
  connection,
  running,
  result,
  failure,
  notice,
  languageName,
  shortcut,
  panel,
  historyCount,
  stdin,
  history,
  heldInput,
  onClear,
  onPanelChange,
}: OutputPanelProps) {
  const clipboard = useClipboard()
  const copyText = result
    ? formatTranscript(result, languageName ?? 'Unknown')
    : failure
      ? failure.message
      : ''
  const canCopy = copyText.length > 0 && !running
  const canClear = (result !== null || failure !== null || notice !== null) && !running
  const copyLabel =
    clipboard.state === 'copied' ? 'Copied' : clipboard.state === 'failed' ? 'Copy failed' : 'Copy output'
  const showOfflineBanner = connection === 'offline' && !running && result !== null
  const summary = liveSummary({ running, result, failure, notice, languageName })

  return (
    <section className="pane pane-output" aria-labelledby="output-heading" aria-busy={running}>
      <div className="toolbar">
        <div className="toolbar-title">
          <div className="panel-tabs" role="tablist" aria-label="Results" onKeyDown={onTabKey}>
            <button
              type="button"
              className={panel === 'output' ? 'panel-tab is-active' : 'panel-tab'}
              role="tab"
              id="tab-output"
              aria-selected={panel === 'output'}
              aria-controls="panel-output"
              tabIndex={panel === 'output' ? 0 : -1}
              onClick={() => onPanelChange('output')}
            >
              <SquareTerminal size={15} aria-hidden="true" />
              Output
            </button>
            <button
              type="button"
              className={panel === 'history' ? 'panel-tab is-active' : 'panel-tab'}
              role="tab"
              id="tab-history"
              aria-selected={panel === 'history'}
              aria-controls="panel-history"
              tabIndex={panel === 'history' ? 0 : -1}
              onClick={() => onPanelChange('history')}
            >
              <History size={15} aria-hidden="true" />
              History
              <span className="tab-count">{historyCount}</span>
            </button>
          </div>
          <h2 id="output-heading" className="visually-hidden">
            {panel === 'output' ? 'Output' : 'Execution history'}
          </h2>
        </div>
        {panel === 'output' ? (
          <div className="toolbar-actions">
            <IconButton
              icon={clipboard.state === 'copied' ? Check : Copy}
              label={copyLabel}
              onClick={() => {
                void clipboard.copy(copyText)
              }}
              disabled={!canCopy}
              tone={clipboard.state === 'copied' ? 'success' : clipboard.state === 'failed' ? 'danger' : 'default'}
            />
            <IconButton icon={Eraser} label="Clear output" onClick={onClear} disabled={!canClear} />
          </div>
        ) : null}
      </div>
      {panel === 'output' ? stdin : null}
      <div
        className="output-body"
        role="tabpanel"
        id={panel === 'output' ? 'panel-output' : 'panel-history'}
        aria-labelledby={panel === 'output' ? 'tab-output' : 'tab-history'}
      >
        <p className="visually-hidden" aria-live="polite">
          {summary}
        </p>
        {panel === 'history' ? (
          history
        ) : (
          <>
            {notice ? (
              <p className="notice" role="status">
                {notice}
              </p>
            ) : null}
            {showOfflineBanner ? (
              <p className="offline-banner" role="status">
                {serviceUnavailableMessage()} The output below is from the last response.
              </p>
            ) : null}
            {running ? <RunningState languageName={languageName} heldInput={heldInput} /> : null}
            {!running && failure ? <FailureCard failure={failure} /> : null}
            {!running && result ? <ResultView result={result} languageName={languageName} /> : null}
            {!running && !failure && !result && !notice ? (
              <EmptyState connection={connection} shortcut={shortcut} />
            ) : null}
          </>
        )}
      </div>
    </section>
  )
}

function RunningState({ languageName, heldInput }: { languageName: string | null; heldInput: boolean }) {
  return (
    <div className="output-empty" role="status">
      <LoaderCircle className="spin" size={28} aria-hidden="true" />
      <h3>Running{languageName ? ` ${languageName}` : ''}</h3>
      <p>Executing in the sandbox. A run usually finishes within 5 seconds.</p>
      {heldInput ? (
        <p>STDIN was not sent. This service only accepts language and code.</p>
      ) : null}
    </div>
  )
}

function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  const tabs = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')
  const current = tabs[event.key === 'ArrowRight' ? 1 : 0]
  current?.focus()
  current?.click()
}

function FailureCard({ failure }: { failure: RequestFailure }) {
  const Icon =
    failure.kind === 'offline' ? WifiOff : failure.kind === 'timeout' ? Timer : CircleExclamationPoint
  const title =
    failure.kind === 'offline'
      ? 'Backend offline'
      : failure.kind === 'timeout'
        ? 'No response'
        : 'Unexpected response'

  return (
    <div className={`failure-card failure-card-${failure.kind}`} role="alert">
      <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
      <div>
        <h3>{title}</h3>
        <p>{failure.message}</p>
      </div>
    </div>
  )
}

function ResultView({
  result,
  languageName,
}: {
  result: ExecutionResult
  languageName: string | null
}) {
  const presentation = describeStatus(result.status)

  return (
    <div className="result enter">
      <div className="result-summary">
        <StatusBadge status={result.status} />
        <dl className="metrics">
          <div>
            <dt>Language</dt>
            <dd>{languageName ?? '—'}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd title={`${result.executionTime} seconds`}>{formatExecutionTime(result.executionTime)}</dd>
          </div>
          <div>
            <dt>Exit code</dt>
            <dd className={result.exitCode === null ? 'metric-empty' : undefined}>
              {formatExitCode(result.exitCode)}
            </dd>
          </div>
        </dl>
      </div>
      <p className="result-detail">{presentation.detail}</p>
      <Stream label="stdout" text={result.stdout} tone="stdout" emptyLabel="No stdout" />
      <Stream label="stderr" text={result.stderr} tone="stderr" emptyLabel="No stderr" />
    </div>
  )
}

function Stream({
  label,
  text,
  tone,
  emptyLabel,
}: {
  label: string
  text: string
  tone: 'stdout' | 'stderr'
  emptyLabel: string
}) {
  const empty = text.length === 0
  return (
    <section className={`stream stream-${tone}`} aria-label={label}>
      <h3>{label}</h3>
      <pre className={empty ? 'stream-pre stream-empty' : 'stream-pre'}>{empty ? emptyLabel : text}</pre>
    </section>
  )
}

function EmptyState({ connection, shortcut }: { connection: ConnectionState; shortcut: string }) {
  if (connection === 'offline') {
    return (
      <div className="output-empty">
        <WifiOff size={28} aria-hidden="true" />
        <h3>Backend offline</h3>
        <p>{serviceUnavailableMessage()}</p>
        <p>The editor stays available. Run again once the service responds.</p>
      </div>
    )
  }

  return (
    <div className="output-empty">
      <SquareTerminal size={28} aria-hidden="true" />
      <h3>Ready to run</h3>
      <p>Execute the editor contents to see stdout, stderr, status, exit code, and execution time.</p>
      <p className="shortcut-hint">{shortcut} runs the current file.</p>
    </div>
  )
}

function liveSummary({
  running,
  result,
  failure,
  notice,
  languageName,
}: {
  running: boolean
  result: ExecutionResult | null
  failure: RequestFailure | null
  notice: string | null
  languageName: string | null
}): string {
  if (running) return `Running ${languageName ?? 'code'}.`
  if (failure) return failure.message
  if (result) {
    const presentation = describeStatus(result.status)
    return `${presentation.label}. Exit code ${formatExitCode(result.exitCode)}. ${presentation.detail}`
  }
  return notice ?? ''
}
