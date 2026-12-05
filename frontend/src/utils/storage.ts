export const STORAGE_KEYS = {
  drafts: 'cloudcode.drafts.v1',
  settings: 'cloudcode.settings.v1',
  history: 'cloudcode.history.v1',
} as const

export function readStorage(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return null
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

export function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The editor keeps working when storage is full or blocked.
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
