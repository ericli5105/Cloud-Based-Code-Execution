import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import {
  DEFAULT_EDITOR_SETTINGS,
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  type EditorSettings,
} from '../types/editor.ts'
import { isRecord, readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage.ts'

function loadSettings(): EditorSettings {
  const saved = readStorage(STORAGE_KEYS.settings)
  if (!isRecord(saved)) return { ...DEFAULT_EDITOR_SETTINGS }
  const fontSize =
    typeof saved.fontSize === 'number' && saved.fontSize >= MIN_FONT_SIZE && saved.fontSize <= MAX_FONT_SIZE
      ? Math.round(saved.fontSize)
      : DEFAULT_EDITOR_SETTINGS.fontSize
  const tabSize = saved.tabSize === 2 || saved.tabSize === 4 || saved.tabSize === 8 ? saved.tabSize : null
  return {
    theme: saved.theme === 'light' ? 'light' : 'dark',
    fontSize,
    tabSize,
    wordWrap: saved.wordWrap === true,
    minimap: saved.minimap === true,
  }
}

export function useEditorSettings() {
  const [settings, setSettings] = useState<EditorSettings>(loadSettings)

  useEffect(() => {
    writeStorage(STORAGE_KEYS.settings, settings)
  }, [settings])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    document.documentElement.style.colorScheme = settings.theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', settings.theme === 'light' ? '#eef2f6' : '#0b0e14')
  }, [settings.theme])

  const updateSettings = useCallback((patch: Partial<EditorSettings>) => {
    setSettings((current) => ({ ...current, ...patch }))
  }, [])

  return { settings, updateSettings }
}
