import type { ExecutionResult } from './api.ts'
import { isRecord } from '../utils/storage.ts'

export const HISTORY_LIMIT = 20

export type HistoryEntry = {
  id: string
  createdAt: string
  languageId: string
  languageName: string
  code: string
  status: string
  stdout: string
  stderr: string
  exitCode: number | null
  executionTime: number
}

export function historyFromResult(
  result: ExecutionResult,
  languageId: string,
  languageName: string,
  code: string,
): HistoryEntry {
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    languageId,
    languageName,
    code,
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode,
    executionTime: result.executionTime,
  }
}

export function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!isRecord(value)) return false
  const exitCode = value.exitCode
  const exitOk = exitCode === null || (typeof exitCode === 'number' && Number.isFinite(exitCode))
  return (
    typeof value.id === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.languageId === 'string' &&
    typeof value.languageName === 'string' &&
    typeof value.code === 'string' &&
    typeof value.status === 'string' &&
    typeof value.stdout === 'string' &&
    typeof value.stderr === 'string' &&
    exitOk &&
    typeof value.executionTime === 'number' &&
    Number.isFinite(value.executionTime)
  )
}
