import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

const srcDir = path.resolve(import.meta.dirname, 'src')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': srcDir },
  },
  build: {
    /**
     * Use './' relative base so the bundled Capacitor Android WebView can
     * load assets from the app bundle directory (file:///android_asset/...).
     * On web / Vite preview this has no negative effect.
     */
    outDir: 'dist',
  },
  /**
   * When CAPACITOR=true the base is set to './' for the Android bundled build.
   * Normal web build uses '/' (default) so dev server and hosted site work correctly.
   */
  base: process.env.CAPACITOR === 'true' ? './' : '/',
})
