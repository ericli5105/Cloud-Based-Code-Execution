import { useEffect, useState } from 'react'

export type ClipboardState = 'idle' | 'copied' | 'failed'

export function useClipboard() {
  const [state, setState] = useState<ClipboardState>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const timer = window.setTimeout(() => setState('idle'), 1600)
    return () => window.clearTimeout(timer)
  }, [state])

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  return { state, copy }
}
