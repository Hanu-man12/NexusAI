import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { Card } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { EmptyState, ErrorState, Spinner } from '@/components/common/States'
import { organisationService } from '@/api/services'
import { ApiNotConfiguredError } from '@/api/http'
import { IconBuilding, IconUser, IconDomain, IconChart } from '@/components/common/Icons'
import { cn } from '@/utils/cn'

const TABS = ['overview', 'members', 'domains', 'activity'] as const
type Tab = (typeof TABS)[number]

interface MemberRow {
  id: string
  name: string
  email: string
  role: string
  status: string
}

export function Organisation() {
  const { user } = useAuth()
  const { notify } = useToast()
  const [tab, setTab] = useState<Tab>('overview')
  const [members, setMembers] = useState<MemberRow[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const role = user?.orgRole
  const isSuperAdmin = role === 'super_admin'
  const orgName = user?.organisation?.name ?? (isSuperAdmin ? 'NEXUS AI Platform' : 'Organisation')

  const loadMembers = async () => {
    setLoading(true)
    setError(null)
    try {
      setMembers(await organisationService.listMembers())
    } catch (err) {
      setError(
        err instanceof ApiNotConfiguredError
          ? 'Member management data is served by the backend, which is not connected yet.'
          : err instanceof Error
            ? err.message
            : 'Members could not be loaded.',
      )
      setMembers(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (tab === 'members' && members === null && !loading && !error) void loadMembers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab])

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-fg">
            {isSuperAdmin ? 'Platform Administration' : 'Organisation Dashboard'}
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            {orgName} · signed in as{' '}
            {isSuperAdmin ? 'NEXUS Super Administrator' : (role ?? 'member').replace('_', ' ')}
          </p>
        </div>
        <Badge tone="accent">
          <IconBuilding className="h-3.5 w-3.5" />
          {user?.organisation?.category === 'education'
            ? 'Education'
            : user?.organisation?.category === 'business'
              ? 'Business'
              : 'Platform'}
        </Badge>
      </div>

      {/* Tabs */}
      <nav aria-label="Organisation sections" className="mb-6 flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-current={tab === t}
            className={cn(
              'whitespace-nowrap rounded-lg px-3 py-2 text-sm capitalize transition-base',
              tab === t
                ? 'bg-surface-3 font-medium text-fg'
                : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
            )}
          >
            {t === 'activity' ? 'Activity Logs' : t === 'domains' ? 'Domain Resources' : t}
          </button>
        ))}
      </nav>

      {tab === 'overview' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <OverviewCard icon={<IconUser className="h-5 w-5" />} label="Members" value="—" note="Loaded from the backend once connected." />
          <OverviewCard icon={<IconDomain className="h-5 w-5" />} label="Assigned domain packs" value="—" note="Managed through the domain resource service." />
          <OverviewCard icon={<IconChart className="h-5 w-5" />} label="Activity (7 days)" value="—" note="Permitted activity logs only." />
          <OverviewCard icon={<IconBuilding className="h-5 w-5" />} label="Plan" value={user?.organisation?.category ?? 'platform'} note="Organisation tier." />
        </div>
      )}

      {tab === 'members' && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-3">
            <p className="text-sm font-medium text-fg">Member management</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => notify('Inviting members is handled by the backend once connected.', 'info')}
            >
              Invite Member
            </Button>
          </div>
          {loading && <Spinner label="Loading members…" />}
          {!loading && error && (
            <ErrorState title="Members unavailable" message={error} onRetry={loadMembers} />
          )}
          {!loading && !error && members === null && (
            <EmptyState
              icon={<IconUser className="h-6 w-6" />}
              title="No member data"
              description="Member, role and permission management is served by the organisation API. The backend is not connected yet."
              action={
                <Button variant="secondary" onClick={loadMembers}>
                  Retry
                </Button>
              }
            />
          )}
          {!loading && members && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-left text-xs uppercase tracking-wide text-fg-subtle">
                    <th className="px-5 py-2.5 font-medium">Name</th>
                    <th className="px-5 py-2.5 font-medium">Email</th>
                    <th className="px-5 py-2.5 font-medium">Role</th>
                    <th className="px-5 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id} className="border-b border-border-subtle last:border-0">
                      <td className="px-5 py-2.5 font-medium text-fg">{m.name}</td>
                      <td className="px-5 py-2.5 text-fg-muted">{m.email}</td>
                      <td className="px-5 py-2.5 capitalize text-fg-muted">{m.role.replace('_', ' ')}</td>
                      <td className="px-5 py-2.5">
                        <Badge tone={m.status === 'active' ? 'success' : 'neutral'}>{m.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {tab === 'domains' && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-fg">Domain resource management</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            Control which domain packs are assigned to organisation members. Assignment and
            distribution are performed by the backend&apos;s domain resource service.
          </p>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => notify('Domain pack assignment is handled by the backend once connected.', 'info')}
          >
            Assign Domain Pack
          </Button>
        </Card>
      )}

      {tab === 'activity' && (
        <Card className="overflow-hidden">
          <div className="border-b border-border-subtle px-5 py-3">
            <p className="text-sm font-medium text-fg">Permitted activity logs</p>
          </div>
          <EmptyState
            icon={<IconChart className="h-6 w-6" />}
            title="Logs unavailable"
            description="Activity logs are served by the backend and only ever display actions you are permitted to see. Private conversations of members are never shown to administrators."
          />
        </Card>
      )}

      {isSuperAdmin && (
        <Card className="mt-6 p-5">
          <h3 className="text-sm font-semibold text-fg">Platform administration</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            As a NEXUS Super Administrator you manage organisations, accounts and platform
            resources. These operations run through the platform administration API.
          </p>
        </Card>
      )}
    </div>
  )
}

function OverviewCard({
  icon,
  label,
  value,
  note,
}: {
  icon: React.ReactNode
  label: string
  value: string
  note: string
}) {
  return (
    <Card className="p-4">
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent-soft text-accent">{icon}</span>
      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-fg-subtle">{label}</p>
      <p className="mt-1 text-xl font-bold capitalize text-fg">{value}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-fg-subtle">{note}</p>
    </Card>
  )
}
