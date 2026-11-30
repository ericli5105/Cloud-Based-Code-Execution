export type LanguageOption = {
  id: string
  name: string
}

export type ExecutionResult = {
  status: string
  stdout: string
  stderr: string
  exitCode: number | null
  executionTime: number
}

export type ConnectionState = 'checking' | 'online' | 'offline'

export type FailureKind = 'offline' | 'timeout' | 'unexpected'

export type RequestFailure = {
  kind: FailureKind
  message: string
  httpStatus: number | null
}
