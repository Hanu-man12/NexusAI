/**
 * NEXUS AI Android release metadata.
 *
 * This file controls what is shown on the /get-app download page.
 *
 * To publish a new release:
 *  1. Build signed release APK: gradlew assembleRelease
 *  2. Upload APK to AWS S3 or place in public/downloads/
 *  3. Update the fields below
 *  4. Set availabilityStatus to 'available'
 *  5. Rebuild and deploy the website
 *
 * APK URL options:
 *  - Local (bundled with website):  '/downloads/nexusai-v1.0.0.apk'
 *  - AWS S3: 'https://your-bucket.s3.amazonaws.com/releases/nexusai-v1.0.0.apk'
 */

export type AvailabilityStatus = 'coming-soon' | 'available'

export interface AppRelease {
  version: string
  versionCode: number
  releaseDate: string
  apkUrl: string
  apkSizeMB: number
  minimumAndroidVersion: string
  minimumAndroidApi: number
  releaseNotes: string[]
  checksum: string
  availabilityStatus: AvailabilityStatus
}

export const APP_RELEASE: AppRelease = {
  version: (import.meta.env.VITE_APK_VERSION as string | undefined) ?? '1.0.0',
  versionCode: 1,
  releaseDate: (import.meta.env.VITE_APK_DATE as string | undefined) ?? '2026-12-11',
  apkUrl: (import.meta.env.VITE_APK_URL as string | undefined) ?? '/downloads/nexusai-v1.0.0.apk',
  apkSizeMB: Number((import.meta.env.VITE_APK_SIZE as string | undefined) ?? '3.5'),
  minimumAndroidVersion: '8.0 (Oreo)',
  minimumAndroidApi: 26,
  releaseNotes: [
    'First public release of NEXUS AI for Android.',
    'Full AI workspace with online and offline mode support.',
    'Document analysis — PDF upload and Q&A.',
    'Data analysis — CSV upload with charts and statistics.',
    'Domain knowledge pack management.',
    'Dark and light theme support.',
    'Sync Centre for local data management.',
  ],
  checksum: '3DAA406E3B5331A6DEAB2D7D4AB03B08EEF80BD4DAF48D6397BC302CC3609134',
  availabilityStatus: 'available',
}
