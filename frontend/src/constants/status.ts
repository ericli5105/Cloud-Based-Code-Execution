export type StatusTone = 'success' | 'danger' | 'warning' | 'neutral'

export type StatusPresentation = {
  label: string
  detail: string
  tone: StatusTone
}

export function describeStatus(status: string): StatusPresentation {
  switch (status) {
    case 'success':
      return {
        label: 'Success',
        detail: 'The program finished with exit code 0.',
        tone: 'success',
      }
    case 'runtime_error':
      return {
        label: 'Runtime error',
        detail: 'The program exited with an error.',
        tone: 'danger',
      }
    case 'timeout':
      return {
        label: 'Timed out',
        detail: 'Execution stopped at the 5-second sandbox limit.',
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
