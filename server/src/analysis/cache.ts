import { createHash } from 'node:crypto'

export function hashImage(pngBase64: string): string {
  return createHash('sha256').update(pngBase64).digest('hex')
}

export class LruCache<T> {
  private readonly entries = new Map<string, T>()
  private readonly capacity: number

  constructor(capacity: number) {
    this.capacity = capacity
  }

  get(key: string): T | undefined {
    const value = this.entries.get(key)
    if (value === undefined) return undefined
    this.entries.delete(key)
    this.entries.set(key, value)
    return value
  }

  set(key: string, value: T) {
    this.entries.delete(key)
    this.entries.set(key, value)
    if (this.entries.size > this.capacity) {
      const oldestKey = this.entries.keys().next().value!
      this.entries.delete(oldestKey)
    }
  }
}
