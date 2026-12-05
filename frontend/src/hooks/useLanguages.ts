import { useEffect, useState } from 'react'
import { fetchLanguages } from '../services/api.ts'
import type { LanguageOption } from '../types/api.ts'

export function useLanguages(): LanguageOption[] | null {
  const [languages, setLanguages] = useState<LanguageOption[] | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchLanguages(controller.signal).then(
      (list) => {
        if (list.length > 0) setLanguages(list)
      },
      () => {
        // Keep the fallback executable set when the catalog cannot be loaded.
      },
    )
    return () => controller.abort()
  }, [])

  return languages
}
