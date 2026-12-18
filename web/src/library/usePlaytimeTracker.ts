import { useEffect, useEffectEvent, useRef } from 'react'

const TICK_MS = 1_000
const FLUSH_EVERY_SECONDS = 60

export function usePlaytimeTracker(
  rom: string | null,
  running: boolean,
  onPlayed: (rom: string, seconds: number) => void,
) {
  const pendingSeconds = useRef(0)
  const report = useEffectEvent(onPlayed)

  useEffect(() => {
    if (!rom || !running) return

    function flush() {
      if (pendingSeconds.current === 0) return
      report(rom!, pendingSeconds.current)
      pendingSeconds.current = 0
    }

    function tick() {
      if (document.visibilityState !== 'visible') return
      pendingSeconds.current += TICK_MS / 1_000
      if (pendingSeconds.current >= FLUSH_EVERY_SECONDS) flush()
    }

    function flushWhenHidden() {
      if (document.visibilityState === 'hidden') flush()
    }

    const timer = setInterval(tick, TICK_MS)
    document.addEventListener('visibilitychange', flushWhenHidden)
    window.addEventListener('pagehide', flush)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', flushWhenHidden)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [rom, running])
}
