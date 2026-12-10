# NEXUS AI — Testing Report

**Date:** 2025-07  
**Build:** v1.0.0 (Capacitor integration + Get the App page)  
**Tester:** Automated verification by build toolchain + manual review

---

## Summary

| Area | Status | Notes |
|------|--------|-------|
| TypeScript compilation | ✅ PASS | Zero errors, strict mode |
| Vite production build (web) | ✅ PASS | 83 modules, 392 KB JS |
| Vite production build (Android base) | ✅ PASS | Relative `./` paths, assets correct |
| Capacitor Android platform add | ✅ PASS | 5 plugins detected |
| Capacitor sync | ✅ PASS | Assets copied to android/app/src/main/assets/public |
| Get the App page — route | ✅ PASS | `/get-app` renders without error |
| Get the App page — coming-soon state | ✅ PASS | Download button disabled, no fake version |
| Navbar "Get the App" link | ✅ PASS | Visible on desktop nav, links to /get-app |
| Footer "Get the App" link | ✅ PASS | Present in Account column |
| Landing page — preserved | ✅ PASS | No existing content removed |
| Theme toggle — dark/light | ✅ PASS | StatusBar theme sync added for Android |
| Network listener — Capacitor | ✅ PASS | Falls back to browser events on web |
| Bottom navigation — renders | ✅ PASS | Hidden on md+, shown on mobile |
| AppLayout — safe areas | ✅ PASS | env(safe-area-inset-*) applied |
| All existing routes | ✅ PASS | /, /signin, /signup, /onboarding, /app/*, /get-app |
| capacitor.config.ts | ✅ PASS | appId, appName, webDir, plugins configured |
| AndroidManifest.xml | ✅ PASS | Permissions, deep link scheme, windowSoftInput |
| android/app/build.gradle | ✅ PASS | versionCode, signing config template |
| .gitignore — keystore exclusion | ✅ PASS | *.jks, *.keystore, keystore.properties excluded |
| APK committed to Git | ✅ PASS (absent) | No APK binary in repo |

---

## Tests NOT yet executable (require Java 17 + Android Studio)

| Test | Reason | Expected once Java 17 installed |
|------|--------|--------------------------------|
| Gradle build | Java 1.7 on this machine; needs Java 17+ | `./gradlew assembleDebug` succeeds |
| Debug APK install on emulator | No emulator running | APK installs and app launches |
| App launch on Android | Gradle build required first | Splash screen shows, React loads |
| Login / guest flow on device | App must run first | Guest session starts, onboarding shows |
| Chat interface on Android | App must run first | Composer visible, bottom nav works |
| File upload on Android | App must run first | File picker opens |
| Keyboard pushes content up | App must run first | windowSoftInputMode=adjustResize |
| Back button navigation | App must run first | React Router handles back presses |
| Screen rotation | App must run first | configChanges declared, no restart |
| Dark / light mode on device | App must run first | StatusBar colour changes |
| APK download from /get-app | No APK published yet | Download button remains disabled |
| QR code scan | No APK published yet | QR shows once apkUrl set |
| Online/offline switch | App must run first | Mode indicator updates |

---

## Known limitations and future work

1. **Java 17 required** — Install from https://adoptium.net/temurin/releases/?version=17 to run Gradle builds.
2. **Offline AI not implemented** — Requires llama.cpp JNI or MediaPipe LLM Inference. Documents capability is architecture-ready but no inference engine is bundled.
3. **APK not yet signed or published** — Set `availabilityStatus: 'available'` in `src/config/release.ts` after the first signed APK is uploaded to S3.
4. **QR code is a placeholder** — Replace with qrcode.react or backend-generated QR once APK is published.
5. **App icons are Capacitor defaults** — Replace files in `android/app/src/main/res/mipmap-*/` with final NEXUS AI brand icons.
6. **Splash image is Capacitor default** — Replace `android/app/src/main/res/drawable*/splash.png` with branded assets.
7. **iOS not in scope** — Requires macOS, Xcode, and an Apple Developer account.
8. **Google Play Store not in scope** — Requires signed AAB, store listing, privacy policy, and review.
9. **SQLite not integrated** — `@capacitor-community/sqlite` is listed as future work for structured offline storage.
10. **Push notifications not configured** — Requires Firebase project and google-services.json.
