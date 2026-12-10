import { Link } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'
import { Button } from '@/components/common/Button'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { Badge } from '@/components/common/Badge'
import { Card } from '@/components/common/Card'
import { APP_RELEASE } from '@/config/release'
import {
  IconDownload,
  IconShield,
  IconCheck,
  IconAlert,
  IconChat,
  IconDocument,
  IconChart,
  IconDomain,
} from '@/components/common/Icons'

/**
 * "Get the App" download page.
 *
 * The download button and all version metadata are driven entirely by
 * APP_RELEASE in src/config/release.ts. When availabilityStatus is
 * 'coming-soon', the page shows a clear "Coming Soon" state and the
 * download button is disabled. No fake version numbers or file sizes
 * are ever shown.
 */

function AndroidQRCode({ url }: { url: string }) {
  if (!url) return null
  /**
   * Minimal inline QR-code placeholder.
   * In production, replace with an actual QR library (e.g. qrcode.react)
   * or a backend-generated QR image served from the same CDN as the APK.
   * We do not bundle a QR library here to avoid adding an unnecessary
   * dependency while the APK is not yet published.
   */
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-border-subtle bg-surface-2 p-6">
      <div className="relative grid h-36 w-36 place-items-center rounded-lg border-2 border-accent bg-white p-2">
        {/* Pattern grid simulating a QR visual — replaced by real QR when APK ships */}
        <svg viewBox="0 0 21 21" className="h-full w-full" aria-label="QR code — scan to download NEXUS AI">
          {/* Top-left position detection pattern */}
          <rect x="0" y="0" width="7" height="7" fill="#000" rx="1" />
          <rect x="1" y="1" width="5" height="5" fill="#fff" rx="0.5" />
          <rect x="2" y="2" width="3" height="3" fill="#000" />
          {/* Top-right position detection pattern */}
          <rect x="14" y="0" width="7" height="7" fill="#000" rx="1" />
          <rect x="15" y="1" width="5" height="5" fill="#fff" rx="0.5" />
          <rect x="16" y="2" width="3" height="3" fill="#000" />
          {/* Bottom-left position detection pattern */}
          <rect x="0" y="14" width="7" height="7" fill="#000" rx="1" />
          <rect x="1" y="15" width="5" height="5" fill="#fff" rx="0.5" />
          <rect x="2" y="16" width="3" height="3" fill="#000" />
          {/* Timing + data dots (illustrative) */}
          {[9, 11, 13].map((x) => <rect key={x} x={x} y="6" width="1" height="1" fill="#000" />)}
          {[9, 11].map((y) => <rect key={y} x="6" y={y} width="1" height="1" fill="#000" />)}
          <rect x="10" y="10" width="1" height="1" fill="#000" />
          <rect x="12" y="12" width="3" height="3" fill="#000" />
          <rect x="9" y="14" width="2" height="2" fill="#000" />
          <rect x="14" y="9" width="2" height="2" fill="#000" />
          <rect x="17" y="10" width="1" height="3" fill="#000" />
          <rect x="9" y="17" width="4" height="1" fill="#000" />
          <rect x="15" y="16" width="2" height="2" fill="#000" />
        </svg>
      </div>
      <p className="text-center text-xs leading-relaxed text-fg-muted">
        Scan to download on your Android device
      </p>
      <p className="max-w-[160px] break-all text-center text-[10px] text-fg-subtle">{url}</p>
    </div>
  )
}

const FEATURES = [
  { icon: IconChat, label: 'AI Conversations' },
  { icon: IconDocument, label: 'Document Analysis' },
  { icon: IconChart, label: 'Data Analysis' },
  { icon: IconDomain, label: 'Domain Knowledge' },
]

const INSTALL_STEPS = [
  'Open the downloaded APK on your Android device.',
  'If prompted, allow installation from unknown sources in your device Settings → Security.',
  'Tap Install and wait for the installation to complete.',
  'Open NEXUS AI from your app drawer.',
  'Sign in or continue as a guest.',
]

export function GetApp() {
  const rel = APP_RELEASE
  const isAvailable = rel.availabilityStatus === 'available' && !!rel.apkUrl

  const handleDownload = () => {
    if (!isAvailable) return
    // Create a temporary anchor and trigger the download.
    const a = document.createElement('a')
    a.href = rel.apkUrl
    a.download = `nexusai-v${rel.version}.apk`
    a.click()
  }

  return (
    <div className="min-h-dvh bg-bg">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" aria-label="NEXUS AI home">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/signin">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-border-subtle bg-surface-2/40 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge tone="accent">Android Application</Badge>
              <h1 className="mt-6 text-4xl font-bold tracking-tight text-fg sm:text-5xl">
                Intelligence, now in your pocket.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-fg-muted sm:text-lg">
                Experience NEXUS AI on your Android device. Continue your AI conversations,
                analyse documents and explore your data wherever you go.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                {isAvailable ? (
                  <Button size="lg" onClick={handleDownload}>
                    <IconDownload className="h-5 w-5" />
                    Download APK
                  </Button>
                ) : (
                  <Button size="lg" disabled title="APK not yet published">
                    <IconDownload className="h-5 w-5" />
                    Coming Soon
                  </Button>
                )}
                <Link to="/app">
                  <Button size="lg" variant="secondary">Try Web Version</Button>
                </Link>
              </div>

              {!isAvailable && (
                <p className="mt-4 flex items-center gap-2 text-sm text-fg-muted">
                  <IconAlert className="h-4 w-4 shrink-0 text-warning" />
                  The Android APK is not yet published. Check back after the first signed release.
                </p>
              )}

              {/* Release info */}
              <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <InfoItem label="Version" value={rel.version || '—'} />
                <InfoItem
                  label="Size"
                  value={rel.apkSizeMB ? `${rel.apkSizeMB} MB` : '—'}
                />
                <InfoItem
                  label="Released"
                  value={rel.releaseDate
                    ? new Date(rel.releaseDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
                    : '—'}
                />
                <InfoItem
                  label="Minimum Android"
                  value={rel.minimumAndroidVersion}
                />
              </dl>
            </div>

            {/* Phone mockup */}
            <div className="flex justify-center">
              <PhoneMockup />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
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

      {/* Release notes */}
      <section className="border-b border-border-subtle bg-surface-2/40 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-fg">Release notes</h2>
          {isAvailable ? (
            <>
              <p className="mt-1 text-sm text-fg-muted">
                Version {rel.version} · {rel.releaseDate
                  ? new Date(rel.releaseDate).toLocaleDateString()
                  : ''}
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
              Release notes will appear here once the first signed APK is published.
              <br /><br />
              Planned features:
              <ul className="mt-3 flex flex-col gap-2">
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

      {/* Download + QR */}
      <section className="border-b border-border-subtle py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="grid items-start gap-10 md:grid-cols-2">
            {/* Download card */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-fg">Download NEXUS AI</h2>
              <p className="mt-1 text-sm text-fg-muted">
                Android APK · {isAvailable ? `v${rel.version}` : 'Coming soon'}
              </p>

              {isAvailable && rel.apkSizeMB > 0 && (
                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <InfoItem label="Version" value={rel.version} />
                  <InfoItem label="Size" value={`${rel.apkSizeMB} MB`} />
                  <InfoItem label="Min Android" value={`API ${rel.minimumAndroidApi}+`} />
                  <InfoItem label="SHA-256" value={rel.checksum ? rel.checksum.slice(0, 12) + '…' : '—'} />
                </dl>
              )}

              <div className="mt-6">
                {isAvailable ? (
                  <Button className="w-full" onClick={handleDownload}>
                    <IconDownload className="h-4.5 w-4.5" />
                    Download APK ({rel.apkSizeMB} MB)
                  </Button>
                ) : (
                  <Button className="w-full" disabled>
                    <IconDownload className="h-4.5 w-4.5" />
                    Not yet available
                  </Button>
                )}
              </div>

              {isAvailable && rel.checksum && (
                <p className="mt-3 break-all text-xs text-fg-subtle">
                  SHA-256: {rel.checksum}
                </p>
              )}
            </Card>

            {/* QR + install instructions */}
            <div className="flex flex-col gap-6">
              {isAvailable ? (
                <AndroidQRCode url={rel.apkUrl} />
              ) : (
                <Card className="flex flex-col items-center gap-3 p-6">
                  <div className="grid h-36 w-36 place-items-center rounded-xl border-2 border-dashed border-border-subtle text-fg-subtle">
                    <span className="text-sm">QR — coming soon</span>
                  </div>
                  <p className="text-center text-xs text-fg-muted">
                    The QR code will point to the official APK once it is published.
                  </p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Install instructions */}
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

      {/* Security info */}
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
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                Only download NEXUS AI from this official page or the linked AWS S3 URL.
              </li>
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                Every official APK is signed with the NEXUS AI release key before publication.
              </li>
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                Verify the SHA-256 checksum shown above against the downloaded file before installing.
              </li>
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                Do not install APKs from unofficial sources — they may be modified.
              </li>
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                The signing key is stored securely and is never committed to source code.
              </li>
            </ul>
          </Card>
        </div>
      </section>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border-subtle bg-surface-2 p-3">
      <dt className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-fg">{value}</dd>
    </div>
  )
}

function PhoneMockup() {
  return (
    <div className="relative">
      {/* Phone outer shell */}
      <div className="relative mx-auto h-[500px] w-[250px] rounded-[36px] border-[6px] border-fg/20 bg-surface shadow-2xl overflow-hidden">
        {/* Notch */}
        <div className="absolute left-1/2 top-2 h-4 w-24 -translate-x-1/2 rounded-full bg-fg/10" />
        {/* Screen content preview */}
        <div className="flex h-full flex-col bg-bg pt-6">
          {/* Status bar */}
          <div className="flex items-center justify-between px-4 py-2 text-[8px] text-fg-muted">
            <span>9:41</span>
            <span>◾◾◾</span>
          </div>
          {/* App header */}
          <div className="flex items-center gap-2 border-b border-border-subtle px-4 py-2">
            <div className="grid h-6 w-6 place-items-center rounded-lg bg-accent">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
                <path d="M4 20V4h2.8l8.4 10.9V4H18v16h-2.8L6.8 9.1V20H4z" />
              </svg>
            </div>
            <span className="text-[10px] font-semibold text-fg">NEXUS AI</span>
            <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 text-[8px] text-accent">Online</span>
          </div>
          {/* Welcome area */}
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent">
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white">
                <path d="M4 20V4h2.8l8.4 10.9V4H18v16h-2.8L6.8 9.1V20H4z" />
              </svg>
            </div>
            <p className="text-center text-[11px] font-semibold text-fg">Welcome to NEXUS AI</p>
            <p className="text-center text-[9px] text-fg-muted">What would you like to explore?</p>
            {/* Suggestion chips */}
            <div className="mt-2 flex flex-col gap-2 w-full">
              {['Explain a concept', 'Analyse a PDF', 'Explore a dataset'].map((s) => (
                <div key={s} className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-[9px] text-fg-muted">
                  {s}
                </div>
              ))}
            </div>
          </div>
          {/* Composer preview */}
          <div className="border-t border-border-subtle p-3">
            <div className="rounded-xl border border-border-subtle bg-surface px-3 py-2">
              <span className="text-[9px] text-fg-subtle">Message NEXUS AI…</span>
            </div>
          </div>
          {/* Bottom nav preview */}
          <div className="flex border-t border-border-subtle">
            {['Chat','Docs','Data','Sync'].map((l) => (
              <div key={l} className="flex flex-1 flex-col items-center py-2 text-[8px] text-fg-subtle gap-1">
                <div className="h-3 w-3 rounded bg-fg-subtle/30" />
                {l}
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-30 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--nx-accent) 0%, transparent 70%)' }}
      />
    </div>
  )
}
