import { useCallback, useEffect, useState } from 'react'
import { HISTORY_LIMIT, isHistoryEntry, type HistoryEntry } from '../types/history.ts'
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage.ts'

function loadHistory(): HistoryEntry[] {
  const saved = readStorage(STORAGE_KEYS.history)
  if (!Array.isArray(saved)) return []
  return saved.filter(isHistoryEntry).slice(0, HISTORY_LIMIT)
}

export function useHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>(loadHistory)

  useEffect(() => {
    writeStorage(STORAGE_KEYS.history, entries)
  }, [entries])

  const add = useCallback((entry: HistoryEntry) => {
    setEntries((current) => [entry, ...current].slice(0, HISTORY_LIMIT))
  }, [])

  const clear = useCallback(() => {
    setEntries([])
  }, [])

  return { entries, add, clear }
}
