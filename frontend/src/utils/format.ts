import type { ExecutionResult } from '../types/api.ts'

export function formatExecutionTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '—'
  const sign = seconds < 0 ? '-' : ''
  const magnitude = Math.abs(seconds)
  if (magnitude === 0) return '0 ms'
  if (magnitude < 1) {
    const milliseconds = magnitude * 1000
    const digits = milliseconds < 10 ? 2 : 1
    return `${sign}${milliseconds.toFixed(digits)} ms`
  }
  if (magnitude < 10) return `${sign}${magnitude.toFixed(3)} s`
  return `${sign}${magnitude.toFixed(2)} s`
}

export function formatExitCode(exitCode: number | null): string {
  return exitCode === null ? '—' : String(exitCode)
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function formatTranscript(result: ExecutionResult, languageName: string): string {
  const exitCode = result.exitCode === null ? 'none' : String(result.exitCode)
  return [
    `Language: ${languageName}`,
    `Status: ${result.status}`,
    `Exit code: ${exitCode}`,
    `Execution time (seconds): ${result.executionTime}`,
    '',
    'stdout:',
    result.stdout,
    '',
    'stderr:',
    result.stderr,
  ].join('\n')
}

export function runShortcutLabel(): string {
  if (typeof navigator === 'undefined') return 'Ctrl+Enter'
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? '⌘ Enter' : 'Ctrl+Enter'
}
