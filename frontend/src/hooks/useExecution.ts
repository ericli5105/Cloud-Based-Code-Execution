import { useCallback, useRef, useState } from 'react'
import { ApiError, executeCode, serviceUnavailableMessage } from '../services/api.ts'
import type { ExecutionResult, RequestFailure } from '../types/api.ts'

type ExecutionHandlers = {
  onReachable: () => void
  onUnreachable: () => void
  onResult?: (result: ExecutionResult, language: string, code: string) => void
}

function toFailure(error: unknown): RequestFailure {
  if (error instanceof ApiError) {
    return {
      kind: error.kind,
      message: error.message,
      httpStatus: error.httpStatus,
    }
  }
  return {
    kind: 'offline',
    message: serviceUnavailableMessage(),
    httpStatus: null,
  }
}

export function useExecution({ onReachable, onUnreachable, onResult }: ExecutionHandlers) {
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<ExecutionResult | null>(null)
  const [failure, setFailure] = useState<RequestFailure | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submittedLanguageId, setSubmittedLanguageId] = useState<string | null>(null)
  const inFlight = useRef(false)

  const run = useCallback(
    (language: string, code: string) => {
      if (inFlight.current) return
      if (code.includes('\0')) {
        setNotice('Code must be text without null characters.')
        return
      }
      if (code.trim() === '') {
        setNotice('Enter some code before running.')
        return
      }

      inFlight.current = true
      setRunning(true)
      setNotice(null)
      setFailure(null)
      setResult(null)
      setSubmittedLanguageId(language)

      void executeCode(language, code)
        .then((execution) => {
          setResult(execution)
          onReachable()
          onResult?.(execution, language, code)
        })
        .catch((error: unknown) => {
          const nextFailure = toFailure(error)
          setFailure(nextFailure)
          if (nextFailure.kind === 'offline' || nextFailure.kind === 'timeout') onUnreachable()
        })
        .finally(() => {
          inFlight.current = false
          setRunning(false)
        })
    },
    [onReachable, onUnreachable, onResult],
  )

  const clear = useCallback(() => {
    if (inFlight.current) return
    setResult(null)
    setFailure(null)
    setNotice(null)
    setSubmittedLanguageId(null)
  }, [])

  const report = useCallback((message: string) => {
    if (inFlight.current) return
    setNotice(message)
  }, [])

  return { running, result, failure, notice, submittedLanguageId, run, clear, report }
}
