# NEXUS AI — Android Build & Release Guide

## Prerequisites

| Tool | Required version | Notes |
|------|-----------------|-------|
| Java JDK | **17 or 21** | Java 7 (currently installed) is too old. Download from https://adoptium.net |
| Android Studio | Latest stable | Includes Android SDK and Emulator |
| Android SDK | API 26+ (Android 8.0) | Set in Android Studio SDK Manager |
| Node.js | 18+ | Already installed |
| npm | 9+ | Already installed |

> ⚠️ **Java upgrade required.** The machine currently has Java 1.7.0_25. Capacitor's Gradle build requires Java 17 minimum. Install from https://adoptium.net/temurin/releases/?version=17 and update JAVA_HOME.

---

## Project structure after Capacitor setup

```
NexusAI/
├── src/                    # React + TypeScript source
├── android/                # Capacitor-generated Android project
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── assets/public/   # Built React assets copied here by cap sync
│   │   │   ├── java/            # MainActivity
│   │   │   └── res/             # Icons, splash, strings, styles
│   │   └── build.gradle         # App module build config
│   ├── capacitor-android/       # Capacitor runtime library
│   └── build.gradle             # Root build config
├── dist/                   # Vite build output (→ copied to Android assets)
├── capacitor.config.ts     # Capacitor configuration
├── vite.config.ts          # Vite config (base='./' for Android builds)
└── package.json            # npm scripts including android:build
```

---

## 1. Development build

### Web development (no Android)
```bash
npm run dev
# Open http://localhost:5173
```

### Android development with live reload
1. Connect an Android device (USB debugging on) or start an emulator.
2. Build and sync:
   ```bash
   # Windows
   npm run build:android:win
   npx cap sync android
   ```
3. Open in Android Studio:
   ```bash
   npx cap open android
   ```
4. Run from Android Studio with the green ▶ button.

For live reload during development (device must be on the same network):
- In capacitor.config.ts, temporarily uncomment:
  ```ts
  server: { url: 'http://YOUR_PC_IP:5173', cleartext: true }
  ```
- Rebuild and sync.
- **Never ship a release build with server.url set.**

---

## 2. Debug APK generation

```bash
# 1. Build web assets with Capacitor base path
npm run build:android:win

# 2. Sync to Android project
npx cap sync android

# 3. Open Android Studio
npx cap open android

# 4. In Android Studio: Build → Build Bundle(s) / APK(s) → Build APK(s)
# Debug APK location: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 3. Signed release APK

### 3a. Create a release keystore (one-time, keep secure)

```bash
# Run from android/ directory
keytool -genkey -v \
  -keystore nexusai-release.jks \
  -alias nexusai \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -storepass YOUR_STORE_PASSWORD \
  -keypass YOUR_KEY_PASSWORD \
  -dname "CN=NEXUS AI, OU=Engineering, O=NEXUS AI, L=YourCity, ST=YourState, C=IN"
```

**Keep `nexusai-release.jks` secure. Never commit it to Git.**

### 3b. Create android/keystore.properties (gitignored)

```properties
storeFile=../nexusai-release.jks
storePassword=YOUR_STORE_PASSWORD
keyAlias=nexusai
keyPassword=YOUR_KEY_PASSWORD
```

### 3c. Enable signing in android/app/build.gradle

Uncomment the `signingConfigs.release` block and the `signingConfig` line in the
`release` buildType.

### 3d. Build signed release APK

```bash
# Windows — from android/ directory
cd android
.\gradlew assembleRelease

# Release APK location:
# android/app/build/outputs/apk/release/app-release.apk
```

---

## 4. Version management

Before every release, update in `android/app/build.gradle`:
```groovy
versionCode 2          // Integer — must increase with every release
versionName "1.1.0"   // Human-readable string
```

Also update `src/config/release.ts` to match.

---

## 5. APK verification

```bash
# Verify signature
apksigner verify --verbose android/app/build/outputs/apk/release/app-release.apk

# Compute SHA-256 checksum (PowerShell)
Get-FileHash android/app/build/outputs/apk/release/app-release.apk -Algorithm SHA256

# Inspect APK contents
aapt dump badging android/app/build/outputs/apk/release/app-release.apk
```

---

## 6. Upload APK to AWS S3

```bash
# Install AWS CLI if not already installed
pip install awscli

# Upload (replace bucket and version)
aws s3 cp android/app/build/outputs/apk/release/app-release.apk \
  s3://YOUR_BUCKET/releases/nexusai-v1.0.0.apk \
  --acl public-read \
  --content-type application/vnd.android.package-archive

# Note the resulting HTTPS URL — use it in step 7
```

---

## 7. Update release metadata on the website

Edit `src/config/release.ts`:
```ts
export const APP_RELEASE: AppRelease = {
  version: '1.0.0',
  versionCode: 1,
  releaseDate: '2025-01-01',
  apkUrl: 'https://YOUR_BUCKET.s3.amazonaws.com/releases/nexusai-v1.0.0.apk',
  apkSizeMB: 28,
  minimumAndroidVersion: '8.0 (Oreo)',
  minimumAndroidApi: 26,
  releaseNotes: ['...'],
  checksum: 'SHA256_HEX_OF_APK',
  availabilityStatus: 'available',   // ← flip this from 'coming-soon'
}
```

Then rebuild and redeploy the website:
```bash
npm run build
# Deploy dist/ to your hosting
```

---

## 8. Install APK on a real device

```bash
# Via ADB (device connected via USB)
adb install android/app/build/outputs/apk/release/app-release.apk

# Or transfer the APK to the device and open it from the file manager.
# Allow installation from unknown sources when prompted.
```

---

## 9. Android permissions used

| Permission | Reason |
|-----------|--------|
| `INTERNET` | API calls to FastAPI backend |
| `ACCESS_NETWORK_STATE` | Online/offline detection |
| `READ_EXTERNAL_STORAGE` (API ≤32) | PDF and CSV uploads |
| `READ_MEDIA_IMAGES` (API 33+) | File picker on Android 13+ |

---

## 10. Offline / local AI — feasibility note

Full offline LLM inference on Android requires significant storage and RAM:
- A quantised 7B-parameter model (Q4_K_M) requires ~4 GB storage and 4–6 GB RAM.
- Sub-3B models (1–2 GB) run on mid-range devices but have limited capability.
- Recommended runtime: **llama.cpp JNI bridge** or **MediaPipe LLM Inference API** (Gemma 2B).

**Current status:** Offline mode is architecture-ready (mode flag, local storage, domain packs)
but the local inference engine is not yet integrated. Online mode with FastAPI is the
supported inference path. Local AI is listed as Future Work.

---

## Future work

- [ ] Upgrade Java to 17 and run Gradle build locally
- [ ] Replace placeholder app icons with final NEXUS AI brand assets
- [ ] Replace placeholder splash image with branded splash
- [ ] Integrate local inference runtime (llama.cpp / MediaPipe) for offline AI
- [ ] Implement SQLite (via @capacitor-community/sqlite) for structured local storage
- [ ] Google Play Store submission (requires signed AAB, store listing, privacy policy)
- [ ] iOS platform (requires macOS + Xcode + Apple Developer account)
- [ ] Push notifications (Firebase Cloud Messaging)
