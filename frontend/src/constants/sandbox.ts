export type SandboxLimitId = 'memory' | 'cpu' | 'timeout' | 'network'

export type SandboxLimit = {
  id: SandboxLimitId
  label: string
  detail: string
}

export type SandboxProfile = {
  memoryMiB: number
  timeoutSeconds: number
  compiles: boolean
}

const CPU_LABEL = '0.5 CPU core'
const CPU_DETAIL = 'Each run is limited to 0.5 CPU core.'
const NETWORK_LABEL = 'Network access disabled'
const NETWORK_DETAIL = 'Sandbox network access is disabled.'

const DEFAULT_PROFILE: SandboxProfile = {
  memoryMiB: 128,
  timeoutSeconds: 5,
  compiles: false,
}

const PROFILES: Record<string, SandboxProfile> = {
  python: DEFAULT_PROFILE,
  javascript: { memoryMiB: 128, timeoutSeconds: 5, compiles: false },
  typescript: { memoryMiB: 256, timeoutSeconds: 5, compiles: false },
  java: { memoryMiB: 512, timeoutSeconds: 20, compiles: true },
  c: { memoryMiB: 256, timeoutSeconds: 15, compiles: true },
  cpp: { memoryMiB: 512, timeoutSeconds: 20, compiles: true },
  go: { memoryMiB: 768, timeoutSeconds: 90, compiles: true },
  rust: { memoryMiB: 512, timeoutSeconds: 30, compiles: true },
}

// Container setup and cleanup sit outside the sandbox timer. Go's 90-second run needs this slack.
export const CLIENT_SETUP_OVERHEAD_MS = 45_000

export function sandboxProfile(languageId: string): SandboxProfile {
  return PROFILES[languageId] ?? DEFAULT_PROFILE
}

export function clientTimeoutMs(languageId: string): number {
  return sandboxProfile(languageId).timeoutSeconds * 1000 + CLIENT_SETUP_OVERHEAD_MS
}

export function sandboxLimitsFor(languageId: string): SandboxLimit[] {
  const profile = sandboxProfile(languageId)
  const memory = `${profile.memoryMiB} MiB`
  const timeout = `${profile.timeoutSeconds}-second timeout`
  return [
    {
      id: 'memory',
      label: memory,
      detail: `Each ${languageName(languageId)} run is limited to ${memory} of memory.`,
    },
    {
      id: 'cpu',
      label: CPU_LABEL,
      detail: CPU_DETAIL,
    },
    {
      id: 'timeout',
      label: timeout,
      detail: `${languageName(languageId)} runs are stopped after ${profile.timeoutSeconds} seconds.`,
    },
    {
      id: 'network',
      label: NETWORK_LABEL,
      detail: NETWORK_DETAIL,
    },
  ]
}

function languageName(languageId: string): string {
  const names: Record<string, string> = {
    python: 'Python',
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    java: 'Java',
    c: 'C',
    cpp: 'C++',
    go: 'Go',
    rust: 'Rust',
  }
  return names[languageId] ?? 'sandbox'
}
