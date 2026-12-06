import { clientTimeoutMs } from '../constants/sandbox.ts'
import type { ExecutionResult, FailureKind, LanguageOption } from '../types/api.ts'

const DEFAULT_API_BASE_URL = 'http://127.0.0.1:5000/api'

export class ApiError extends Error {
  readonly kind: FailureKind
  readonly httpStatus: number | null

  constructor(kind: FailureKind, message: string, httpStatus: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.httpStatus = httpStatus
  }
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL
  if (typeof configured !== 'string') return DEFAULT_API_BASE_URL
  const trimmed = configured.trim().replace(/\/+$/, '')
  return trimmed.length > 0 ? trimmed : DEFAULT_API_BASE_URL
}

export function serviceUnavailableMessage(): string {
  return `The execution service at ${getApiBaseUrl()} is unavailable. Confirm that the backend is running and that this page is allowed to call it.`
}

function endpoint(path: string): string {
  return `${getApiBaseUrl()}${path}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isExecutionResult(value: unknown): value is ExecutionResult {
  if (!isRecord(value)) return false
  const { status, stdout, stderr, exitCode, executionTime } = value
  if (typeof status !== 'string' || status.trim() === '') return false
  if (typeof stdout !== 'string' || typeof stderr !== 'string') return false
  if (!(exitCode === null || (typeof exitCode === 'number' && Number.isFinite(exitCode)))) {
    return false
  }
  return typeof executionTime === 'number' && Number.isFinite(executionTime)
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (text.trim() === '') return undefined
  try {
    return JSON.parse(text) as unknown
  } catch {
    return undefined
  }
}

function timeoutSignal(language: string): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(clientTimeoutMs(language))
  }
  return undefined
}

export function executeRequestBody(language: string, code: string): { language: string; code: string } {
  return { language, code }
}

export async function checkHealth(signal?: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch(endpoint('/health'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal,
    })
    if (!response.ok) return false
    const payload = await readJson(response)
    return isRecord(payload) && payload.status === 'ok'
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error
    return false
  }
}

export async function fetchLanguages(signal?: AbortSignal): Promise<LanguageOption[]> {
  const response = await fetch(endpoint('/languages'), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal,
  })
  if (!response.ok) {
    throw new ApiError(
      'unexpected',
      `The language list could not be loaded (HTTP ${response.status}).`,
      response.status,
    )
  }
  const payload = await readJson(response)
  if (!isRecord(payload) || !Array.isArray(payload.languages)) {
    throw new ApiError('unexpected', 'The language list was not in the expected format.')
  }

  return payload.languages.map((item) => {
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.name !== 'string') {
      throw new ApiError('unexpected', 'The language list was not in the expected format.')
    }
    const id = item.id.trim()
    const name = item.name.trim()
    if (id === '' || name === '') {
      throw new ApiError('unexpected', 'The language list was not in the expected format.')
    }
    return { id, name }
  })
}

export async function executeCode(language: string, code: string): Promise<ExecutionResult> {
  // The API rejects any body other than these two fields. Do not add stdin here.
  const payload = executeRequestBody(language, code)
  const timeoutMs = clientTimeoutMs(language)
  let response: Response
  try {
    response = await fetch(endpoint('/execute'), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: timeoutSignal(language),
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      const seconds = timeoutMs / 1000
      throw new ApiError(
        'timeout',
        `No response arrived within ${seconds} seconds. This is a connection timeout, not a sandbox result. Check that the backend is running and try again.`,
      )
    }
    if (error instanceof Error && error.name === 'AbortError') throw error
    throw new ApiError('offline', serviceUnavailableMessage())
  }

  const body = await readJson(response)
  if (isExecutionResult(body)) return body

  if (body === undefined) {
    throw new ApiError(
      'unexpected',
      response.ok
        ? 'The execution service returned a response that could not be read as JSON.'
        : `The execution service returned HTTP ${response.status} without a JSON execution result.`,
      response.status,
    )
  }

  throw new ApiError(
    'unexpected',
    response.ok
      ? 'The execution service returned JSON that is not an execution result.'
      : `The execution service returned HTTP ${response.status} without an execution result.`,
    response.status,
  )
}
