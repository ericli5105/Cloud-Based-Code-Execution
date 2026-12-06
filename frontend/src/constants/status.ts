export type StatusTone = 'success' | 'danger' | 'warning' | 'neutral'

export type StatusPresentation = {
  label: string
  detail: string
  tone: StatusTone
}

export type StatusContext = {
  timeoutSeconds?: number
  stderr?: string
}

const EXPERIMENTAL_WARNING = /^(?:\(node:\d+\)\s+)?ExperimentalWarning\b/
const TRACE_WARNING_HINT = /^\(Use `node --trace-warnings/

const COMPILE_FAILURE = [
  /\.java:\d+:.*\berror:/i,
  /\.(?:c|cc|cpp|cxx|h|hpp):\d+:\d+:\s*(?:fatal\s+)?error:/i,
  /\berror\[E\d+\]:/,
  /\.go:\d+:\d+:/,
  /\.rs:\d+:\d+:/,
  /could not compile/i,
]

export function displayStderr(status: string, stderr: string): string {
  if (status !== 'success') return stderr
  const kept = stderr
    .split(/\r?\n/)
    .filter((line) => !EXPERIMENTAL_WARNING.test(line.trim()) && !TRACE_WARNING_HINT.test(line.trim()))
  return kept.join('\n').trim()
}

export function compilationFailure(stderr: string): boolean {
  return COMPILE_FAILURE.some((pattern) => pattern.test(stderr))
}

export function describeStatus(status: string, context: StatusContext = {}): StatusPresentation {
  switch (status) {
    case 'success':
      return {
        label: 'Success',
        detail: 'The program finished with exit code 0.',
        tone: 'success',
      }
    case 'runtime_error':
      if (compilationFailure(context.stderr ?? '')) {
        return {
          label: 'Compilation error',
          detail: 'The compiler reported an error. The service reports this as runtime_error.',
          tone: 'danger',
        }
      }
      return {
        label: 'Runtime error',
        detail: 'The program exited with an error.',
        tone: 'danger',
      }
    case 'timeout':
      return {
        label: 'Timed out',
        detail:
          context.timeoutSeconds === undefined
            ? 'Execution stopped because it reached the sandbox time limit.'
            : `Execution stopped at the ${context.timeoutSeconds}-second sandbox limit.`,
        tone: 'warning',
      }
    case 'output_limit':
      return {
        label: 'Output limit',
        detail: 'Execution stopped because captured output reached the 1 MB limit.',
        tone: 'warning',
      }
    case 'invalid_request':
      return {
        label: 'Invalid request',
        detail: 'The service rejected this submission before running it.',
        tone: 'danger',
      }
    case 'unavailable':
      return {
        label: 'Unavailable',
        detail: 'The sandbox could not run this submission.',
        tone: 'warning',
      }
    case 'internal_error':
      return {
        label: 'Internal error',
        detail: 'The execution service hit an unexpected error.',
        tone: 'danger',
      }
    default:
      return {
        label: status,
        detail: 'The service returned this execution status.',
        tone: 'neutral',
      }
  }
}
