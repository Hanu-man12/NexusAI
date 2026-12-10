/**
 * NEXUS AI Android release metadata.
 *
 * Update this file when a new APK is published to AWS S3 (or another
 * official host). The website "Get the App" page reads from this config.
 *
 * Rules:
 *  - Never commit a fake version or APK URL.
 *  - Set availabilityStatus to 'coming-soon' until the first signed APK
 *    is verified and uploaded to the official host.
 *  - apkUrl must point to the HTTPS download URL of the signed, verified APK.
 *  - checksum is the SHA-256 hex digest of the APK file.
 *
 * To override via environment at build time, set:
 *   VITE_APK_URL, VITE_APK_VERSION, VITE_APK_SIZE, VITE_APK_DATE
 */

export type AvailabilityStatus = 'coming-soon' | 'available'

export interface AppRelease {
  version: string
  versionCode: number
  releaseDate: string        // ISO 8601 date string
  apkUrl: string             // HTTPS URL — empty string means not yet published
  apkSizeMB: number          // 0 means unknown / not published
  minimumAndroidVersion: string
  minimumAndroidApi: number
  releaseNotes: string[]
  checksum: string           // SHA-256 of the APK — empty until published
  availabilityStatus: AvailabilityStatus
}

export const APP_RELEASE: AppRelease = {
  version: (import.meta.env.VITE_APK_VERSION as string | undefined) ?? '',
  versionCode: 1,
  releaseDate: (import.meta.env.VITE_APK_DATE as string | undefined) ?? '',
  apkUrl: (import.meta.env.VITE_APK_URL as string | undefined) ?? '',
  apkSizeMB: Number((import.meta.env.VITE_APK_SIZE as string | undefined) ?? '0'),
  minimumAndroidVersion: '8.0 (Oreo)',
  minimumAndroidApi: 26,
  releaseNotes: [
    'First public release of NEXUS AI for Android.',
    'Full AI workspace, document analysis and data analysis.',
    'Online mode with FastAPI backend.',
    'Offline-ready architecture with domain pack support.',
    'Dark and light theme.',
  ],
  checksum: '',
  availabilityStatus: 'coming-soon',
}
