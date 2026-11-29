import { useCallback, useEffect, useRef, useState } from 'react'
import { checkHealth } from '../services/api.ts'
import type { ConnectionState } from '../types/api.ts'

const HEALTH_INTERVAL_MS = 8000

export function useBackendStatus() {
  const [connection, setConnection] = useState<ConnectionState>('checking')
  const generation = useRef(0)

  const markOnline = useCallback(() => {
    generation.current += 1
    setConnection('online')
  }, [])

  const markOffline = useCallback(() => {
    generation.current += 1
    setConnection('offline')
  }, [])

  useEffect(() => {
    let active = true

    function ping() {
      const id = generation.current + 1
      generation.current = id
      checkHealth().then(
        (online) => {
          if (!active || generation.current !== id) return
          setConnection(online ? 'online' : 'offline')
        },
        () => {
          if (!active || generation.current !== id) return
          setConnection('offline')
        },
      )
    }

    function handleOnline() {
      ping()
    }

    function handleVisibility() {
      if (document.visibilityState === 'visible') ping()
    }

    ping()
    const timer = window.setInterval(ping, HEALTH_INTERVAL_MS)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', markOffline)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', markOffline)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [markOffline])

  return { connection, markOnline, markOffline }
}
