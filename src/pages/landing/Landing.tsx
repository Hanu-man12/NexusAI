import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'
import { Button } from '@/components/common/Button'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { Badge } from '@/components/common/Badge'
import { isBrowserPlatform } from '@/platform/capacitor'
import {
  IconChat,
  IconDocument,
  IconChart,
  IconDomain,
  IconCloud,
  IconWifiOff,
  IconShield,
  IconPerson,
  IconSchool,
  IconBuilding,
  IconSparkle,
  IconCheck,
  IconDownload,
  IconMenu,
  IconX,
} from '@/components/common/Icons'

const CAPABILITIES = [
  { icon: IconChat, title: 'AI Conversations', text: 'Natural, context-aware assistance for questions, drafting and problem solving.' },
  { icon: IconDocument, title: 'Document Analysis', text: 'Upload PDFs and ask targeted questions with grounded answers.' },
  { icon: IconChart, title: 'Data Analysis', text: 'Explore spreadsheets with statistics, insights and visualisations.' },
  { icon: IconChart, title: 'Visualisations', text: 'Turn datasets into clear charts ready for reports and presentations.' },
  { icon: IconDomain, title: 'Domain Knowledge', text: 'Install focused knowledge packs for deep, reliable subject expertise.' },
  { icon: IconWifiOff, title: 'Online & Offline', text: 'Cloud-grade intelligence online; local runtime and domain packs offline.' },
]

const AUDIENCES = [
  {
    icon: IconPerson,
    title: 'Personal',
    text: 'A private AI companion for learning, writing and everyday analysis — with optional offline domain packs.',
    points: ['Personal AI workspace', 'Offline domain packs', 'Local-first privacy'],
  },
  {
    icon: IconSchool,
    title: 'Education',
    text: 'Classroom-ready AI for students, teachers and institutions with role-based access to resources.',
    points: ['Student & teacher roles', 'Institution administration', 'Assigned learning resources'],
  },
  {
    icon: IconBuilding,
    title: 'Business',
    text: 'Organisation-wide intelligence with department controls, permitted activity logs and managed resources.',
    points: ['Employee workspaces', 'Department & role management', 'Organisation resource control'],
  },
]

const STEPS = [
  { n: '01', title: 'Create your space', text: 'Sign up as a personal user or join your education or business organisation with an invitation code.' },
  { n: '02', title: 'Choose your knowledge', text: 'Install the domain packs that matter to you, or receive the ones your organisation assigns.' },
  { n: '03', title: 'Start working', text: 'Chat, analyse documents and explore datasets — from one workspace, online or offline.' },
  { n: '04', title: 'Stay in sync', text: 'Signed-in users sync conversations and files to the cloud when permissions allow; guests stay local.' },
]

const NAV = [
  { href: '#features', label: 'Features' },
  { href: '#solutions', label: 'Solutions' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#about', label: 'About' },
]

export function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-dvh bg-bg">
      {/* ── Navigation ───────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">

          {/* Logo — always visible */}
          <Link to="/" aria-label="NEXUS AI home" className="shrink-0">
            <Logo />
          </Link>

          {/* Desktop nav links — hidden on mobile */}
          <nav className="ml-6 hidden items-center gap-6 md:flex" aria-label="Main">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="whitespace-nowrap text-sm font-medium text-fg-muted transition-base hover:text-fg"
              >
                {n.label}
              </a>
            ))}
            {/* Get the App — only in browser, never in native apps */}
            {isBrowserPlatform && (
              <Link
                to="/get-app"
                className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-sm font-medium text-accent transition-base hover:bg-accent hover:text-white"
              >
                <IconDownload className="h-3.5 w-3.5" />
                Get the App
              </Link>
            )}
          </nav>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Desktop right-side actions */}
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            <Link to="/signin">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>

          {/* Mobile: theme toggle + hamburger */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-border-subtle bg-surface-2 text-fg-muted transition-base hover:text-fg"
            >
              {mobileMenuOpen
                ? <IconX className="h-5 w-5" />
                : <IconMenu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-border-subtle bg-surface/98 pb-4 md:hidden">
            <nav className="flex flex-col px-4 pt-3" aria-label="Mobile main">
              {NAV.map((n) => (
                <a
                  key={n.href}
                  href={n.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="border-b border-border-subtle py-3 text-sm font-medium text-fg-muted transition-base hover:text-fg"
                >
                  {n.label}
                </a>
              ))}
              {/* Get the App — only in browser */}
              {isBrowserPlatform && (
                <Link
                  to="/get-app"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 border-b border-border-subtle py-3 text-sm font-medium text-accent"
                >
                  <IconDownload className="h-4 w-4" />
                  Get the App
                </Link>
              )}
              <div className="mt-4 flex flex-col gap-2">
                <Link to="/signin" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="secondary" className="w-full">Sign In</Button>
                </Link>
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full">Get Started</Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border-subtle">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(48rem 24rem at 72% -10%, color-mix(in srgb, var(--nx-accent) 16%, transparent), transparent)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
          <Badge tone="accent">
            <IconSparkle className="h-3.5 w-3.5" /> Hybrid intelligence — cloud and local
          </Badge>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-fg sm:text-5xl lg:text-6xl">
            One Intelligence.
            <br />
            Every Workspace.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">
            An intelligent platform that brings AI conversations, document understanding and data
            analysis together — online and offline.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link to="/signup">
              <Button size="lg">Get Started</Button>
            </Link>
            <a href="#features">
              <Button size="lg" variant="secondary">Explore Features</Button>
            </a>
          </div>
        </div>
      </section>

      {/* Core capabilities */}
      <section id="features" className="border-b border-border-subtle py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Capabilities"
            title="Everything you need, in one workspace"
            text="Six core capabilities power every NEXUS AI experience."
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((c) => (
              <div
                key={c.title}
                className="group rounded-xl border border-border-subtle bg-surface p-6 transition-base hover:border-accent/40"
              >
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-accent-soft text-accent">
                  <c.icon className="h-5.5 w-5.5" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-fg">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Audiences */}
      <section id="solutions" className="border-b border-border-subtle bg-surface-2/50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Solutions"
            title="Built for three kinds of workspace"
            text="Personal, education and business — each with the right roles, resources and controls."
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {AUDIENCES.map((a) => (
              <div key={a.title} className="rounded-xl border border-border-subtle bg-surface p-7">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-accent-soft text-accent">
                  <a.icon className="h-5.5 w-5.5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-fg">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{a.text}</p>
                <ul className="mt-5 flex flex-col gap-2.5">
                  {a.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-sm text-fg-muted">
                      <IconCheck className="h-4 w-4 shrink-0 text-success" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Online vs Offline */}
      <section className="border-b border-border-subtle py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Hybrid architecture"
            title="Works with the cloud. Works without it."
            text="NEXUS AI runs on cloud services when connected, and on a local AI runtime with installed domain packs when it is not."
          />
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-border-subtle bg-surface p-7">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-info/10 text-info">
                <IconCloud className="h-5.5 w-5.5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-fg">Online Mode</h3>
              <ul className="mt-4 flex flex-col gap-3">
                {[
                  'Cloud AI inference with full capability',
                  'Cloud document and data processing',
                  'Authorised cloud storage and synchronisation',
                  'Organisation-wide resources and collaboration',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-sm leading-relaxed text-fg-muted">
                    <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-info" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface p-7">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-surface-3 text-fg-muted">
                <IconWifiOff className="h-5.5 w-5.5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-fg">Offline Mode</h3>
              <ul className="mt-4 flex flex-col gap-3">
                {[
                  'Local AI runtime for private inference',
                  'Installed domain knowledge packs',
                  'Conversations and files saved locally',
                  'No AWS connectivity required for local work',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-sm leading-relaxed text-fg-muted">
                    <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-b border-border-subtle bg-surface-2/50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="How NEXUS AI works"
            title="From sign-up to synced, in four steps"
            text="A short, guided path into the workspace."
          />
          <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-xl border border-border-subtle bg-surface p-6">
                <span className="text-sm font-semibold tracking-widest text-accent">{s.n}</span>
                <h3 className="mt-3 text-base font-semibold text-fg">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Security & privacy */}
      <section id="about" className="border-b border-border-subtle py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Security & control"
              title="Privacy by structure, not promise"
              text="NEXUS AI separates personal data from domain resources and keeps administrators out of private conversations by default."
            />
            <ul className="mt-8 flex flex-col gap-4">
              {[
                'Guest data never leaves the device — it stays local.',
                'Signed-in data syncs only when the internet is available and permission is granted.',
                'Pending changes upload only after a successful, verified sync.',
                'Sync always respects organisation permissions.',
                'Private conversations and documents are never exposed to administrators by default.',
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm leading-relaxed text-fg-muted">
                  <IconShield className="mt-0.5 h-4.5 w-4.5 shrink-0 text-accent" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-border-subtle bg-surface p-8">
            <h3 className="text-base font-semibold text-fg">Platform at a glance</h3>
            <dl className="mt-6 grid grid-cols-2 gap-6">
              {[
                ['Frontend', 'React + TypeScript'],
                ['Backend', 'Python FastAPI'],
                ['Relational data', 'PostgreSQL'],
                ['Vector retrieval', 'Qdrant'],
                ['Local inference', 'Ollama'],
                ['Cloud services', 'AWS'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{k}</dt>
                  <dd className="mt-1 text-sm font-medium text-fg">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-xs leading-relaxed text-fg-subtle">
              NEXUS AI is a BCA final-year project. This website is the frontend application;
              AI inference, storage and synchronisation are provided by the platform services
              listed above.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl">
            Bring intelligence to your workspace.
          </h2>
          <p className="mt-4 text-base text-fg-muted">
            Get started with NEXUS AI today — explore the workspace as a guest in seconds.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/signup">
              <Button size="lg">Get Started</Button>
            </Link>
            <Link to="/signin">
              <Button size="lg" variant="secondary">Sign In</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border-subtle bg-surface-2/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-8 md:flex-row">
            <div>
              <Logo />
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-fg-muted">
                One Intelligence. Every Workspace. A hybrid AI platform for personal,
                education and business users.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
              <FooterCol
                title="Product"
                links={[
                  ['Features', '#features'],
                  ['Solutions', '#solutions'],
                  ['How It Works', '#how-it-works'],
                ]}
              />
              <FooterCol
                title="Account"
                links={[
                  ['Sign In', '/signin'],
                  ['Get Started', '/signup'],
                  ['Get the App', '/get-app'],
                ]}
              />
              <FooterCol
                title="Workspace"
                links={[
                  ['AI Workspace', '/app'],
                  ['Documents', '/app/documents'],
                  ['Data Analysis', '/app/analytics'],
                ]}
              />
            </div>
          </div>
          <p className="mt-10 border-t border-border-subtle pt-6 text-xs text-fg-subtle">
            © {new Date().getFullYear()} NEXUS AI. Final-year BCA project.
          </p>
        </div>
      </footer>
    </div>
  )
}

function SectionHeading({
  eyebrow,
  title,
  text,
  align = 'center',
}: {
  eyebrow: string
  title: string
  text: string
  align?: 'center' | 'left'
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">{eyebrow}</p>
      <h2 className="mt-3 text-2xl font-bold tracking-tight text-fg sm:text-3xl">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-fg-muted sm:text-base">{text}</p>
    </div>
  )
}

function FooterCol({ title, links }: { title: string; links: Array<[string, string]> }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-fg">{title}</h3>
      <ul className="mt-3 flex flex-col gap-2">
        {links.map(([label, href]) => (
          <li key={label}>
            {href.startsWith('/') ? (
              <Link to={href} className="text-sm text-fg-muted transition-base hover:text-fg">
                {label}
              </Link>
            ) : (
              <a href={href} className="text-sm text-fg-muted transition-base hover:text-fg">
                {label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
