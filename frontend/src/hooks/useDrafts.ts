import { useCallback, useEffect, useState } from 'react'
import { templateDrafts } from '../constants/examples.ts'
import { isRecord, readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage.ts'

function loadDrafts(): Record<string, string> {
  const drafts = templateDrafts()
  const saved = readStorage(STORAGE_KEYS.drafts)
  if (!isRecord(saved)) return drafts
  for (const [languageId, value] of Object.entries(saved)) {
    if (typeof value === 'string') drafts[languageId] = value
  }
  return drafts
}

export function useDrafts() {
  const [drafts, setDrafts] = useState<Record<string, string>>(loadDrafts)

  useEffect(() => {
    writeStorage(STORAGE_KEYS.drafts, drafts)
  }, [drafts])

  const updateDraft = useCallback((languageId: string, value: string) => {
    setDrafts((current) => ({ ...current, [languageId]: value }))
  }, [])

  return { drafts, updateDraft }
}
