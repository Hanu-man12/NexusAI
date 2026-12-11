/**
 * Capacitor platform helpers.
 *
 * All runtime Capacitor calls are isolated here so React components and
 * services never import Capacitor directly. On the web the same logic falls
 * back to browser APIs, keeping the website fully functional.
 */

import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'
import { Network } from '@capacitor/network'
import { StatusBar, Style } from '@capacitor/status-bar'
import { SplashScreen } from '@capacitor/splash-screen'

/**
 * Platform / environment detection.
 *
 * isNativePlatform() — true whenever the React bundle is running inside a
 * Capacitor native shell (Android, iOS, Windows, etc.).  It is false in every
 * web browser, including mobile browsers, PWAs and local dev servers.
 *
 * isBrowserPlatform — the inverse; true only in a real browser.
 *
 * Use isBrowserPlatform (not platform === 'android') everywhere you need to
 * show or hide browser-only UI like "Get the App".  This way the check
 * remains correct on every future native platform without code changes.
 */
export const isNative = Capacitor.isNativePlatform()
export const isBrowserPlatform = !isNative          // web browsers only
export const platform = Capacitor.getPlatform()     // 'android' | 'ios' | 'web'
export const isAndroid = platform === 'android'

// ---------------------------------------------------------------------------
// App lifecycle
// ---------------------------------------------------------------------------

/** Hide the native splash screen once React has mounted. */
export async function hideSplash(): Promise<void> {
  if (!isNative) return
  try {
    await SplashScreen.hide({ fadeOutDuration: 300 })
  } catch {
    /* noop — web or not supported */
  }
}

/** Sync status-bar style with the current theme. */
export async function applyStatusBarTheme(dark: boolean): Promise<void> {
  if (!isNative) return
  try {
    await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light })
    await StatusBar.setBackgroundColor({
      color: dark ? '#0b0d14' : '#ffffff',
    })
  } catch {
    /* noop */
  }
}

// ---------------------------------------------------------------------------
// Persistent storage — Capacitor Preferences on native, localStorage on web
// ---------------------------------------------------------------------------

const PREFIX = 'nexusai:'

export const nativeStorage = {
  async get<T>(key: string): Promise<T | null> {
    if (!isNative) {
      // Web fallback — same behaviour as storage.service.ts
      try {
        const raw = localStorage.getItem(PREFIX + key)
        return raw ? (JSON.parse(raw) as T) : null
      } catch {
        return null
      }
    }
    try {
      const { value } = await Preferences.get({ key: PREFIX + key })
      return value ? (JSON.parse(value) as T) : null
    } catch {
      return null
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    if (!isNative) {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value))
      } catch { /* noop */ }
      return
    }
    try {
      await Preferences.set({ key: PREFIX + key, value: JSON.stringify(value) })
    } catch { /* noop */ }
  },

  async remove(key: string): Promise<void> {
    if (!isNative) {
      try { localStorage.removeItem(PREFIX + key) } catch { /* noop */ }
      return
    }
    try {
      await Preferences.remove({ key: PREFIX + key })
    } catch { /* noop */ }
  },
}

// ---------------------------------------------------------------------------
// Network status
// ---------------------------------------------------------------------------

export async function getNetworkStatus(): Promise<{ connected: boolean; connectionType: string }> {
  if (!isNative) {
    return {
      connected: navigator.onLine,
      connectionType: 'unknown',
    }
  }
  try {
    const status = await Network.getStatus()
    return { connected: status.connected, connectionType: status.connectionType }
  } catch {
    return { connected: navigator.onLine, connectionType: 'unknown' }
  }
}

export function addNetworkListener(
  callback: (connected: boolean) => void,
): () => void {
  if (!isNative) {
    const on = () => callback(true)
    const off = () => callback(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }
  const handle = Network.addListener('networkStatusChange', (status) => {
    callback(status.connected)
  })
  return () => { void handle.then((h) => h.remove()) }
}
