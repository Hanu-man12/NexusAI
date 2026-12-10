import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { Logo } from '@/components/common/Logo'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Badge } from '@/components/common/Badge'
import { DOMAIN_CATALOG } from '@/services/auth.service'
import { IconDomain, IconCheck, IconBuilding, IconSparkle } from '@/components/common/Icons'
import { cn } from '@/utils/cn'
import type { DomainPack } from '@/types/models'

export function Onboarding() {
  const { user, joinOrganisation, choosePersonalDomain, completeOnboarding } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [selectedDomain, setSelectedDomain] = useState<string | null>(null)
  const [orgCode, setOrgCode] = useState('')
  const [orgError, setOrgError] = useState<string | null>(null)
  const [onboardingError, setOnboardingError] = useState<string | null>(null)

  if (!user) return <Navigate to="/signin" replace />

  const isOrgUser = user.category === 'education' || user.category === 'business'

  const handleOrgJoin = (e: FormEvent) => {
    e.preventDefault()
    setOrgError(null)
    const result = joinOrganisation(orgCode)
    if (result.ok) {
      notify(result.message, 'success')
      navigate('/app')
    } else {
      setOrgError(result.message)
    }
  }

  const finishPersonal = () => {
    if (!selectedDomain) {
      setOnboardingError('Choose one domain to set up offline usage. You can add more later.')
      return
    }
    choosePersonalDomain(selectedDomain)
    completeOnboarding()
    navigate('/app')
  }

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="flex h-14 items-center justify-between border-b border-border-subtle px-4">
        <Logo size="sm" />
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          <div className="mb-8 text-center">
            <Badge tone="accent">
              <IconSparkle className="h-3.5 w-3.5" /> Workspace setup
            </Badge>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-fg">
              {isOrgUser ? 'Join your organisation' : 'Choose your offline domain'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              {isOrgUser
                ? `Enter the invitation code issued by ${user.category === 'education' ? 'your institution' : 'your company'}. Your role and permitted resources are assigned by the organisation.`
                : 'Pick one domain pack to make available offline first. Additional domain packs can be added any time from Domain Knowledge.'}
            </p>
          </div>

          {isOrgUser ? (
            <div className="rounded-2xl border border-border-subtle bg-surface p-7">
              <div className="mb-5 flex items-center gap-3 rounded-lg bg-surface-2 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent-soft text-accent">
                  <IconBuilding className="h-5 w-5" />
                </span>
                <p className="text-sm leading-relaxed text-fg-muted">
                  A Google or LinkedIn login alone does <strong className="text-fg">not</strong> grant
                  organisation membership. Membership requires this invitation code, verified by
                  your organisation.
                </p>
              </div>
              <form onSubmit={handleOrgJoin} className="flex flex-col gap-4" noValidate>
                <Input
                  label="Invitation / organisation code"
                  name="orgCode"
                  placeholder="e.g. EDU-2026-CAMPUS"
                  hint="Issued by your administrator."
                  value={orgCode}
                  onChange={(e) => setOrgCode(e.target.value)}
                  error={orgError ?? undefined}
                  required
                />
                <Button type="submit">Join Organisation</Button>
              </form>
              <button
                type="button"
                onClick={() => {
                  completeOnboarding()
                  navigate('/app')
                }}
                className="mt-4 w-full text-center text-xs text-fg-subtle underline-offset-2 hover:text-fg hover:underline"
              >
                Skip for now — join later from Settings
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-border-subtle bg-surface p-7">
              <div className="grid gap-3 sm:grid-cols-2">
                {DOMAIN_CATALOG.map((d: DomainPack) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedDomain(d.id)
                      setOnboardingError(null)
                    }}
                    aria-pressed={selectedDomain === d.id}
                    className={cn(
                      'flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-base',
                      selectedDomain === d.id
                        ? 'border-accent bg-accent-soft'
                        : 'border-border-subtle hover:bg-surface-2',
                    )}
                  >
                    <span className="flex w-full items-center justify-between">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-surface-3 text-accent">
                        <IconDomain className="h-4.5 w-4.5" />
                      </span>
                      {selectedDomain === d.id && (
                        <IconCheck className="h-5 w-5 text-accent" />
                      )}
                    </span>
                    <span className="text-sm font-semibold text-fg">{d.name}</span>
                    <span className="text-xs leading-relaxed text-fg-muted">{d.description}</span>
                    <span className="mt-1 text-xs text-fg-subtle">
                      v{d.version} · {d.sizeMB} MB · offline capable
                    </span>
                  </button>
                ))}
              </div>
              {onboardingError && (
                <p role="alert" className="mt-4 rounded-lg bg-danger/10 px-3 py-2.5 text-sm text-danger">
                  {onboardingError}
                </p>
              )}
              <Button className="mt-6 w-full" onClick={finishPersonal}>
                Continue to Workspace
              </Button>
              <p className="mt-3 text-center text-xs leading-relaxed text-fg-subtle">
                The domain pack downloads through the local resource manager once the backend is
                connected. This selection sets your preferred domain.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
