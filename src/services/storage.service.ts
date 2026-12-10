/**
 * Storage abstraction.
 *
 * On web:    uses localStorage (unchanged from original).
 * On Android / iOS: delegates to Capacitor Preferences via platform/capacitor.ts
 *
 * All UI components and services use this module only — never Capacitor or
 * localStorage directly. This keeps the mobile packaging swap transparent.
 *
 * NOTE: The async Capacitor path is exposed through nativeStorage in
 * platform/capacitor.ts. This synchronous shim is kept for contexts that
 * cannot be async (initial useState initialisers). Those reads always use
 * localStorage as a fast bootstrap cache; Capacitor async reads update them
 * shortly after mount through the useAsyncStorage hook.
 */

const PREFIX = 'nexusai:'

export const storage = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw ? (JSON.parse(raw) as T) : null
    } catch {
      return null
    }
  },
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      // Storage full or unavailable — degrade gracefully.
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(PREFIX + key)
    } catch {
      /* noop */
    }
  },
}
