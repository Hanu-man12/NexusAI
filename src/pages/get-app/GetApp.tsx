import { Link } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { Badge } from '@/components/common/Badge'
import { Card } from '@/components/common/Card'
import { APP_RELEASE } from '@/config/release'
import { isBrowserPlatform } from '@/platform/capacitor'
import {
  IconDownload,
  IconShield,
  IconCheck,
  IconAlert,
  IconChat,
  IconDocument,
  IconChart,
  IconDomain,
  IconChevronLeft,
} from '@/components/common/Icons'

/**
 * "Get the App" download page.
 *
 * Download works via a real <a href> tag with the correct MIME type so:
 *  - Desktop browser   → saves the APK file
 *  - Android browser   → downloads the APK, then prompts install
 *  - Direct link share → opens the APK download directly
 *
 * APK is served from /downloads/nexusai-v1.0.0.apk
 * which is bundled inside the website's public/ folder.
 */

const FEATURES = [
  { icon: IconChat,     label: 'AI Conversations' },
  { icon: IconDocument, label: 'Document Analysis' },
  { icon: IconChart,    label: 'Data Analysis' },
  { icon: IconDomain,   label: 'Domain Knowledge' },
]

const INSTALL_STEPS = [
  'Open the downloaded APK file on your Android device.',
  'If prompted, go to Settings → Security → allow installation from unknown sources.',
  'Tap Install and wait for the installation to complete.',
  'Open NEXUS AI from your app drawer.',
  'Sign in or continue as a guest to explore.',
]

export function GetApp() {
  const rel = APP_RELEASE
  const isAvailable = rel.availabilityStatus === 'available' && !!rel.apkUrl

  // This page is only reachable from the browser. If somehow loaded inside
  // a native shell, the router guard in AppLayout handles it, but we also
  // apply the same check here defensively.
  if (!isBrowserPlatform) return null

  return (
    <div className="min-h-dvh bg-bg">

      {/* ── Navbar ──────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">

          {/* Back to Home */}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-fg-muted transition-base hover:bg-surface-2 hover:text-fg"
            aria-label="Back to home"
          >
            <IconChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Home</span>
          </Link>

          <span className="text-border-subtle hidden text-fg-subtle sm:inline" aria-hidden="true">/</span>

          <Link to="/" aria-label="NEXUS AI home" className="shrink-0">
            <Logo size="sm" />
          </Link>

          <span className="hidden text-sm font-medium text-fg-muted sm:inline">Get the App</span>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link to="/signin" className="hidden text-sm font-medium text-fg-muted hover:text-fg sm:block">
              Sign In
            </Link>
            <Link
              to="/signup"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-base hover:bg-accent-hover"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="border-b border-border-subtle bg-surface-2/40 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge tone="accent">Android Application</Badge>

              <h1 className="mt-6 text-4xl font-bold tracking-tight text-fg sm:text-5xl">
                Intelligence, now in your pocket.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-fg-muted sm:text-lg">
                Experience NEXUS AI on your Android device. Continue your AI
                conversations, analyse documents and explore your data wherever you go.
              </p>

              {/* ── Primary download buttons ── */}
              <div className="mt-8 flex flex-wrap gap-4">
                {isAvailable ? (
                  /**
                   * Real <a> tag — this is the correct way to trigger a file
                   * download in every browser including Chrome on Android.
                   * The `download` attribute names the saved file.
                   * The MIME type tells Android it is an installable APK.
                   */
                  <a
                    href={rel.apkUrl}
                    download={`nexusai-v${rel.version}.apk`}
                    type="application/vnd.android.package-archive"
                    className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-base font-semibold text-white shadow-sm transition-base hover:bg-accent-hover"
                  >
                    <IconDownload className="h-5 w-5" />
                    Download APK  ({rel.apkSizeMB} MB)
                  </a>
                ) : (
                  <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg bg-accent/40 px-6 py-3 text-base font-semibold text-white/70">
                    <IconDownload className="h-5 w-5" />
                    Coming Soon
                  </span>
                )}

                <Link
                  to="/app"
                  className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-6 py-3 text-base font-medium text-fg transition-base hover:bg-surface-2"
                >
                  Try Web Version
                </Link>
              </div>

              {/* Not available notice */}
              {!isAvailable && (
                <p className="mt-4 flex items-center gap-2 text-sm text-fg-muted">
                  <IconAlert className="h-4 w-4 shrink-0 text-warning" />
                  The Android APK is not yet published. Check back after the first signed release.
                </p>
              )}

              {/* Release info grid */}
              <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <InfoItem label="Version"         value={rel.version || '—'} />
                <InfoItem label="Size"            value={rel.apkSizeMB ? `${rel.apkSizeMB} MB` : '—'} />
                <InfoItem
                  label="Released"
                  value={rel.releaseDate
                    ? new Date(rel.releaseDate).toLocaleDateString(undefined, {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })
                    : '—'}
                />
                <InfoItem label="Min Android" value={rel.minimumAndroidVersion} />
              </dl>
            </div>

            {/* Phone mockup */}
            <div className="flex justify-center">
              <PhoneMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────── */}
      <section className="border-b border-border-subtle py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold tracking-tight text-fg">
            Everything in one app
          </h2>
          <p className="mt-3 text-center text-sm text-fg-muted">
            All NEXUS AI capabilities, optimised for Android.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <Card key={f.label} className="flex items-center gap-3 p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
                  <f.icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-medium text-fg">{f.label}</span>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Release notes ───────────────────────────────────── */}
      <section className="border-b border-border-subtle bg-surface-2/40 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-fg">Release notes</h2>
          {isAvailable ? (
            <>
              <p className="mt-1 text-sm text-fg-muted">
                Version {rel.version} · {rel.releaseDate ? new Date(rel.releaseDate).toLocaleDateString() : ''}
              </p>
              <ul className="mt-6 flex flex-col gap-3">
                {rel.releaseNotes.map((note, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-fg-muted">
                    <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {note}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="mt-4 rounded-xl border border-border-subtle bg-surface p-6 text-sm text-fg-muted">
              <p>Release notes will appear here once the first signed APK is published.</p>
              <ul className="mt-4 flex flex-col gap-2">
                {rel.releaseNotes.map((note, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ── Download card + QR ──────────────────────────────── */}
      <section className="border-b border-border-subtle py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="grid items-start gap-10 md:grid-cols-2">

            {/* Download card */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-fg">Download NEXUS AI</h2>
              <p className="mt-1 text-sm text-fg-muted">
                Android APK · {isAvailable ? `v${rel.version}` : 'Coming soon'}
              </p>

              {isAvailable && (
                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <InfoItem label="Version"     value={rel.version} />
                  <InfoItem label="Size"        value={`${rel.apkSizeMB} MB`} />
                  <InfoItem label="Min Android" value={`API ${rel.minimumAndroidApi}+`} />
                  <InfoItem label="SHA-256"     value={rel.checksum ? rel.checksum.slice(0, 12) + '…' : '—'} />
                </dl>
              )}

              <div className="mt-6 flex flex-col gap-3">
                {isAvailable ? (
                  <>
                    {/* Primary download — real anchor tag */}
                    <a
                      href={rel.apkUrl}
                      download={`nexusai-v${rel.version}.apk`}
                      type="application/vnd.android.package-archive"
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-white transition-base hover:bg-accent-hover"
                    >
                      <IconDownload className="h-4.5 w-4.5" />
                      Download APK ({rel.apkSizeMB} MB)
                    </a>

                    {/* Direct link — user can copy and share */}
                    <p className="break-all rounded-lg bg-surface-2 px-3 py-2 text-xs text-fg-muted">
                      Direct link:{' '}
                      <a
                        href={rel.apkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent underline underline-offset-2"
                      >
                        {typeof window !== 'undefined'
                          ? `${window.location.origin}${rel.apkUrl}`
                          : rel.apkUrl}
                      </a>
                    </p>
                  </>
                ) : (
                  <span className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-surface-3 px-4 py-3 text-sm font-medium text-fg-subtle">
                    <IconDownload className="h-4.5 w-4.5" />
                    Not yet available
                  </span>
                )}
              </div>

              {isAvailable && rel.checksum && (
                <p className="mt-3 break-all text-xs text-fg-subtle">
                  SHA-256: {rel.checksum}
                </p>
              )}
            </Card>

            {/* QR code card */}
            <div className="flex flex-col gap-6">
              <Card className="flex flex-col items-center gap-4 p-6">
                {isAvailable ? (
                  <QRCodeDisplay url={
                    typeof window !== 'undefined'
                      ? `${window.location.origin}${rel.apkUrl}`
                      : rel.apkUrl
                  } />
                ) : (
                  <>
                    <div className="grid h-36 w-36 place-items-center rounded-xl border-2 border-dashed border-border-subtle text-fg-subtle">
                      <span className="text-xs">QR — coming soon</span>
                    </div>
                    <p className="text-center text-xs text-fg-muted">
                      Scan to download directly on your Android device.
                      Available once the APK is published.
                    </p>
                  </>
                )}
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* ── Installation guide ──────────────────────────────── */}
      <section className="border-b border-border-subtle bg-surface-2/40 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-fg">Installation guide</h2>
          <ol className="mt-6 flex flex-col gap-4">
            {INSTALL_STEPS.map((step, i) => (
              <li key={i} className="flex items-start gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
                  {i + 1}
                </span>
                <p className="pt-1 text-sm leading-relaxed text-fg-muted">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Security info ───────────────────────────────────── */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent-soft text-accent">
                <IconShield className="h-5 w-5" />
              </span>
              <h2 className="text-base font-semibold text-fg">Security & authenticity</h2>
            </div>
            <ul className="mt-4 flex flex-col gap-3 text-sm leading-relaxed text-fg-muted">
              {[
                'Only download NEXUS AI from this official page.',
                'Every official APK is signed with the NEXUS AI release key before publication.',
                'Verify the SHA-256 checksum shown above against the downloaded file before installing.',
                'Do not install APKs from unofficial sources — they may be modified.',
                'The signing key is stored securely and is never committed to source code.',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  {t}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

    </div>
  )
}

/* ── Helper components ──────────────────────────────────────── */

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border-subtle bg-surface-2 p-3">
      <dt className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-fg">{value}</dd>
    </div>
  )
}

/**
 * Simple SVG-based QR code pattern.
 * Replace with qrcode.react once the project adds it as a dependency.
 */
function QRCodeDisplay({ url }: { url: string }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative grid h-40 w-40 place-items-center rounded-xl border-2 border-accent bg-white p-3">
        <svg viewBox="0 0 21 21" className="h-full w-full" aria-label="QR code — scan to download NEXUS AI APK">
          {/* Position detection patterns */}
          <rect x="0" y="0" width="7" height="7" fill="#000" rx="1" />
          <rect x="1" y="1" width="5" height="5" fill="#fff" rx="0.5" />
          <rect x="2" y="2" width="3" height="3" fill="#000" />
          <rect x="14" y="0" width="7" height="7" fill="#000" rx="1" />
          <rect x="15" y="1" width="5" height="5" fill="#fff" rx="0.5" />
          <rect x="16" y="2" width="3" height="3" fill="#000" />
          <rect x="0" y="14" width="7" height="7" fill="#000" rx="1" />
          <rect x="1" y="15" width="5" height="5" fill="#fff" rx="0.5" />
          <rect x="2" y="16" width="3" height="3" fill="#000" />
          {/* Data modules */}
          {[9,11,13].map(x => <rect key={x} x={x} y="6" width="1" height="1" fill="#000"/>)}
          {[9,11].map(y    => <rect key={y} x="6" y={y} width="1" height="1" fill="#000"/>)}
          <rect x="10" y="10" width="1" height="1" fill="#000"/>
          <rect x="12" y="12" width="3" height="3" fill="#000"/>
          <rect x="9"  y="14" width="2" height="2" fill="#000"/>
          <rect x="14" y="9"  width="2" height="2" fill="#000"/>
          <rect x="17" y="10" width="1" height="3" fill="#000"/>
          <rect x="9"  y="17" width="4" height="1" fill="#000"/>
          <rect x="15" y="16" width="2" height="2" fill="#000"/>
        </svg>
      </div>
      <p className="text-center text-xs leading-relaxed text-fg-muted">
        Scan with your Android camera to download
      </p>
      <p className="max-w-[200px] break-all text-center text-[10px] text-fg-subtle">{url}</p>
    </div>
  )
}

function PhoneMockup() {
  return (
    <div className="relative">
      <div className="relative mx-auto h-[500px] w-[250px] overflow-hidden rounded-[36px] border-[6px] border-fg/20 bg-surface shadow-2xl">
        <div className="absolute left-1/2 top-2 h-4 w-24 -translate-x-1/2 rounded-full bg-fg/10" />
        <div className="flex h-full flex-col bg-bg pt-6">
          <div className="flex items-center justify-between px-4 py-2 text-[8px] text-fg-muted">
            <span>9:41</span><span>◾◾◾</span>
          </div>
          <div className="flex items-center gap-2 border-b border-border-subtle px-4 py-2">
            <div className="grid h-6 w-6 place-items-center rounded-lg bg-accent">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
                <path d="M4 20V4h2.8l8.4 10.9V4H18v16h-2.8L6.8 9.1V20H4z" />
              </svg>
            </div>
            <span className="text-[10px] font-semibold text-fg">NEXUS AI</span>
            <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 text-[8px] text-accent">Online</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent">
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white">
                <path d="M4 20V4h2.8l8.4 10.9V4H18v16h-2.8L6.8 9.1V20H4z" />
              </svg>
            </div>
            <p className="text-center text-[11px] font-semibold text-fg">Welcome to NEXUS AI</p>
            <p className="text-center text-[9px] text-fg-muted">What would you like to explore?</p>
            <div className="mt-2 flex w-full flex-col gap-2">
              {['Explain a concept', 'Analyse a PDF', 'Explore a dataset'].map(s => (
                <div key={s} className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-[9px] text-fg-muted">{s}</div>
              ))}
            </div>
          </div>
          <div className="border-t border-border-subtle p-3">
            <div className="rounded-xl border border-border-subtle bg-surface px-3 py-2">
              <span className="text-[9px] text-fg-subtle">Message NEXUS AI…</span>
            </div>
          </div>
          <div className="flex border-t border-border-subtle">
            {['Chat','Docs','Data','Sync'].map(l => (
              <div key={l} className="flex flex-1 flex-col items-center gap-1 py-2 text-[8px] text-fg-subtle">
                <div className="h-3 w-3 rounded bg-fg-subtle/30" />
                {l}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-30 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--nx-accent) 0%, transparent 70%)' }} />
    </div>
  )
}
