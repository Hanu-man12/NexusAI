import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { Card } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { domainService } from '@/api/services'
import { localSession, DOMAIN_CATALOG } from '@/services/auth.service'
import { IconDomain, IconDownload, IconCheck, IconBuilding } from '@/components/common/Icons'
import { formatBytes } from '@/utils/format'
import { cn } from '@/utils/cn'

type InstallPhase = 'idle' | 'demo' | 'error'

export function Domains() {
  const { user } = useAuth()
  const { notify } = useToast()
  const [installedIds, setInstalledIds] = useState<string[]>(() =>
    localSession.getInstalledDomainIds(),
  )
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [phase, setPhase] = useState<Record<string, InstallPhase>>({})

  useEffect(() => {
    localSession.setInstalledDomainIds(installedIds)
  }, [installedIds])

  const isPersonal = !user?.organisation
  const packs = domainService.listAvailablePacks()
  const orgControls = user?.orgRole === 'institution_admin' || user?.orgRole === 'business_admin' || user?.orgRole === 'super_admin'

  /** Polls the backend install status; without a backend we show an honest notice. */
  const install = async (packId: string, packName: string) => {
    if (progress[packId] !== undefined) return
    try {
      // Real path: the backend verifies, extracts and indexes the ZIP pack.
      await domainService.installPack(packId)
      setInstalledIds((prev) => [...new Set([...prev, packId])])
    } catch {
      // Backend not connected: show the status flow this page will display,
      // clearly labelled, without faking a successful extraction.
      setPhase((p) => ({ ...p, [packId]: 'demo' }))
      notify(
        `Installing “${packName}” requires the local resource manager (backend). The status flow below previews what you will see once connected.`,
        'info',
      )
      const start = Date.now()
      const timer = window.setInterval(() => {
        const pct = Math.min(95, ((Date.now() - start) / 40) * 1)
        setProgress((p) => ({ ...p, [packId]: pct }))
        if (pct >= 95) {
          window.clearInterval(timer)
          setPhase((p) => ({ ...p, [packId]: 'error' }))
          setProgress((p) => ({ ...p, [packId]: 0 }))
        }
      }, 250)
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-fg">Domain Knowledge</h2>
        <p className="mt-1 text-sm text-fg-muted">
          Domain packs are ZIP resource packages handled by the backend&apos;s resource manager.
          They are extracted and indexed outside the browser.
        </p>
      </div>

      {!isPersonal && !orgControls && (
        <Card className="mb-6 flex items-start gap-3 p-4">
          <IconBuilding className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <p className="text-sm leading-relaxed text-fg-muted">
            Your organisation controls which domain packs are available to you. Contact your
            administrator to request additional domains.
          </p>
        </Card>
      )}

      {orgControls && (
        <Card className="mb-6 flex items-start gap-3 p-4">
          <IconBuilding className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <p className="text-sm leading-relaxed text-fg-muted">
            As an organisation administrator you control which domain packs are assigned to
            members. Pack management syncs with the organisation service once the backend is
            connected.
          </p>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {packs.map((d) => {
          const installed = installedIds.includes(d.id)
          const pct = progress[d.id]
          return (
            <Card key={d.id} className={cn('p-5', installed && 'border-success/40')}>
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent-soft text-accent">
                  <IconDomain className="h-5 w-5" />
                </span>
                {installed ? (
                  <Badge tone="success">
                    <IconCheck className="h-3.5 w-3.5" /> Installed
                  </Badge>
                ) : (
                  <Badge>{d.category}</Badge>
                )}
              </div>
              <h3 className="mt-4 text-sm font-semibold text-fg">{d.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-fg-muted">{d.description}</p>
              <p className="mt-3 text-xs text-fg-subtle">
                v{d.version} · {formatBytes(d.sizeMB * 1024 * 1024)}
                {d.availableOffline ? ' · offline capable' : ''}
              </p>

              {pct !== undefined && pct > 0 && (
                <div className="mt-4">
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                    <div className="h-full rounded-full bg-info transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-fg-subtle">
                    {pct < 40 ? 'Verifying package…' : pct < 80 ? 'Extracting & indexing…' : 'Preparing knowledge index…'}
                  </p>
                </div>
              )}

              {phase[d.id] === 'error' && pct === 0 && (
                <p className="mt-3 text-xs leading-relaxed text-warning">
                  Installation paused — backend required. Status preview ended.
                </p>
              )}

              <div className="mt-4">
                {installed ? (
                  <Button variant="secondary" size="sm" className="w-full" disabled>
                    Available offline
                  </Button>
                ) : isPersonal || orgControls ? (
                  <Button variant="secondary" size="sm" className="w-full" onClick={() => install(d.id, d.name)}>
                    <IconDownload className="h-4 w-4" />
                    Add Domain
                  </Button>
                ) : (
                  <Button variant="secondary" size="sm" className="w-full" disabled
                    title="Assigned by your organisation">
                    Organisation-assigned
                  </Button>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <p className="mt-6 text-xs leading-relaxed text-fg-subtle">
        Installed packs: {installedIds.length} of {packs.length} · Onboarding selection:{' '}
        {installedIds[0] ? DOMAIN_CATALOG.find((d) => d.id === installedIds[0])?.name ?? installedIds[0] : 'none'}.
        Domain resources are stored separately from personal user data.
      </p>
    </div>
  )
}
