import { useEffect, useState } from 'react'
import { FALLBACK_LANGUAGES } from '../constants/examples.ts'
import { fetchLanguages } from '../services/api.ts'
import type { LanguageOption } from '../types/api.ts'

export function useLanguages(): LanguageOption[] {
  const [languages, setLanguages] = useState<LanguageOption[]>(FALLBACK_LANGUAGES)

  useEffect(() => {
    const controller = new AbortController()
    fetchLanguages(controller.signal).then(
      (list) => {
        if (list.length > 0) setLanguages(list)
      },
      () => {
        // Keep Python and JavaScript available when the catalog cannot be loaded.
      },
    )
    return () => controller.abort()
  }, [])

  return languages
}
