import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void): () => void {
  const query = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function getDevicePixelRatio(): number {
  return window.devicePixelRatio
}

export function useDevicePixelRatio(): number {
  return useSyncExternalStore(subscribe, getDevicePixelRatio)
}
