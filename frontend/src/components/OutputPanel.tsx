import {
  CircleExclamationPoint,
  Eraser,
  Copy,
  Check,
  LoaderCircle,
  SquareTerminal,
  Timer,
  WifiOff,
} from 'lucide-react'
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
  onClear: () => void
}

export default function OutputPanel({
  connection,
  running,
  result,
  failure,
  notice,
  languageName,
  shortcut,
  onClear,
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
    <section className="pane pane-output" aria-labelledby="output-heading">
      <div className="toolbar">
        <div className="toolbar-title">
          <SquareTerminal size={16} strokeWidth={1.9} aria-hidden="true" />
          <h2 id="output-heading">Output</h2>
        </div>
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
      </div>
      <div className="output-body">
        <p className="visually-hidden" aria-live="polite">
          {summary}
        </p>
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
        {running ? <RunningState languageName={languageName} /> : null}
        {!running && failure ? <FailureCard failure={failure} /> : null}
        {!running && result ? <ResultView result={result} languageName={languageName} /> : null}
        {!running && !failure && !result && !notice ? (
          <EmptyState connection={connection} shortcut={shortcut} />
        ) : null}
      </div>
    </section>
  )
}

function RunningState({ languageName }: { languageName: string | null }) {
  return (
    <div className="output-empty" role="status">
      <LoaderCircle className="spin" size={28} aria-hidden="true" />
      <h3>Running{languageName ? ` ${languageName}` : ''}</h3>
      <p>Executing in the sandbox. A run usually finishes within 5 seconds.</p>
    </div>
  )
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
