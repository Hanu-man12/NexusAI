import pkg from '@capacitor/cli'
const { CapacitorConfig } = pkg as unknown as { CapacitorConfig: unknown }
void CapacitorConfig

/**
 * NEXUS AI — Capacitor configuration
 *
 * appId   : reverse-domain Android application ID (configurable per environment)
 * appName : shown on the Android launcher
 * webDir  : must match Vite's build output directory
 *
 * Server.url is intentionally left undefined so the production app bundles
 * and serves its own web assets from the APK.
 *
 * For local development against a Vite dev server on a connected device:
 *   set server.url = 'http://10.0.2.2:5173' and server.cleartext = true
 *   (10.0.2.2 is the Android emulator's alias for the host machine)
 */

export default {
  appId: 'com.nexusai.app',
  appName: 'NEXUS AI',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#0b0d14',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'Dark',
      backgroundColor: '#0b0d14',
      overlaysWebView: false,
    },
    Preferences: {
      group: 'nexusai',
    },
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
}
