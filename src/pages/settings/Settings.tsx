import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useToast } from '@/contexts/ToastContext'
import { useConversations } from '@/contexts/ConversationsContext'
import { localSession } from '@/services/auth.service'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { formatBytes } from '@/utils/format'
import { cn } from '@/utils/cn'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'account', label: 'Account' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'ai', label: 'AI Preferences' },
  { id: 'privacy', label: 'Data & Privacy' },
  { id: 'storage', label: 'Storage' },
  { id: 'sync', label: 'Synchronisation' },
] as const

type Tab = (typeof TABS)[number]['id'] | 'organisation'

export function Settings() {
  const { user, mode, setMode, isOnline, signOut, joinOrganisation } = useAuth()
  const { theme, setTheme } = useTheme()
  const { conversations } = useConversations()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('profile')
  const [name, setName] = useState(user?.name ?? '')
  const [orgCode, setOrgCode] = useState('')
  const [syncEnabled, setSyncEnabled] = useState(true)
  const [aiVerbosity, setAiVerbosity] = useState<'concise' | 'balanced' | 'detailed'>('balanced')

  const orgAdmin = user?.orgRole === 'institution_admin' || user?.orgRole === 'business_admin'
  const tabs: Array<{ id: Tab; label: string }> = [...TABS, ...(user?.organisation || orgAdmin ? [{ id: 'organisation' as Tab, label: 'Organisation' }] : [])]

  const saveProfile = () => {
    notify('Profile updates are stored by the backend once connected.', 'info')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-lg font-semibold text-fg">Settings</h2>

      <div className="mt-6 grid gap-6 lg:grid-cols-[200px_1fr]">
        {/* Tab list */}
        <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id}
              className={cn(
                'whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-base',
                tab === t.id
                  ? 'bg-surface-3 font-medium text-fg'
                  : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {tab === 'profile' && (
            <Card className="p-5">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-accent-soft text-lg font-semibold text-accent">
                  {user?.avatarInitials}
                </span>
                <div>
                  <p className="text-base font-semibold text-fg">{user?.name}</p>
                  <p className="text-sm text-fg-muted">{user?.email ?? 'Local guest session'}</p>
                </div>
              </div>
              <div className="mt-6 max-w-md">
                <Input label="Display name" name="displayName" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <Button className="mt-4" onClick={saveProfile}>Save Changes</Button>
            </Card>
          )}

          {tab === 'account' && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-fg">Account</h3>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <Item k="Category" v={user?.isGuest ? 'Guest' : user?.category ?? '—'} />
                <Item k="Role" v={user?.orgRole?.replace('_', ' ') ?? 'Personal user'} />
                <Item k="Organisation" v={user?.organisation?.name ?? 'None'} />
                <Item k="Session" v={user?.isGuest ? 'Local only' : 'Backend session'} />
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-fg-subtle">
                Password changes and account deletion require the backend once connected.
              </p>
              <Button
                variant="danger"
                className="mt-4"
                onClick={() => {
                  signOut()
                  navigate('/')
                }}
              >
                Sign Out
              </Button>
            </Card>
          )}

          {tab === 'appearance' && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-fg">Theme</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(['dark', 'light'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTheme(t)}
                    aria-pressed={theme === t}
                    className={cn(
                      'rounded-xl border p-4 text-left transition-base',
                      theme === t ? 'border-accent bg-accent-soft' : 'border-border-subtle hover:bg-surface-2',
                    )}
                  >
                    <span className="text-sm font-medium capitalize text-fg">{t} mode</span>
                    <p className="mt-1 text-xs text-fg-muted">
                      {t === 'dark'
                        ? 'Deep charcoal backgrounds with violet accents.'
                        : 'Soft white surfaces with subtle blue accents.'}
                    </p>
                  </button>
                ))}
              </div>
            </Card>
          )}

          {tab === 'ai' && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-fg">AI preferences</h3>
              <div className="mt-4 max-w-md">
                <label className="text-sm font-medium text-fg">Response detail</label>
                <div className="mt-2 grid grid-cols-3 overflow-hidden rounded-lg border border-border-subtle">
                  {(['concise', 'balanced', 'detailed'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAiVerbosity(v)}
                      className={cn(
                        'px-3 py-2 text-sm capitalize transition-base',
                        aiVerbosity === v ? 'bg-accent text-white' : 'text-fg-muted hover:text-fg',
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <label className="mt-6 flex items-center justify-between gap-4">
                  <span>
                    <span className="block text-sm font-medium text-fg">Offline mode</span>
                    <span className="block text-xs text-fg-muted">
                      Use the local runtime when the connection drops.
                    </span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={mode === 'offline'}
                    onClick={() => setMode(mode === 'online' ? 'offline' : 'online')}
                    className={cn(
                      'relative h-6 w-11 shrink-0 rounded-full transition-base',
                      mode === 'offline' ? 'bg-accent' : 'bg-surface-3',
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-base',
                        mode === 'offline' ? 'left-[22px]' : 'left-0.5',
                      )}
                    />
                  </button>
                </label>
                <p className="mt-4 text-xs leading-relaxed text-fg-subtle">
                  Model selection and inference settings are managed by the backend (cloud) or the
                  local runtime (Ollama) once connected.
                </p>
              </div>
            </Card>
          )}

          {tab === 'privacy' && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-fg">Data & privacy</h3>
              <ul className="mt-4 flex flex-col gap-3 text-sm leading-relaxed text-fg-muted">
                <li>Guest data stays on this device and is never uploaded.</li>
                <li>Signed-in data syncs only with your permission.</li>
                <li>Private conversations are not visible to organisation administrators by default.</li>
                <li>Domain resources are stored separately from personal data.</li>
              </ul>
              <Button
                variant="secondary"
                className="mt-5"
                onClick={() => notify('Data export is generated by the backend once connected.', 'info')}
              >
                Request Data Export
              </Button>
            </Card>
          )}

          {tab === 'storage' && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-fg">Storage</h3>
              <div className="mt-4">
                <div className="h-2.5 overflow-hidden rounded-full bg-surface-3">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${Math.min(100, (localSession.getStorageUsageBytes() / (25 * 1024 * 1024)) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-fg-subtle">
                  {formatBytes(localSession.getStorageUsageBytes())} used of ~25 MB browser-local
                  quota (conversations, session, preferences). Model files and domain packs are
                  never stored in the browser.
                </p>
              </div>
              <Button
                variant="secondary"
                className="mt-5"
                onClick={() => {
                  localSession.clearAll()
                  notify('Local app data cleared. Reloading…', 'success')
                  window.setTimeout(() => window.location.reload(), 800)
                }}
              >
                Clear Local Data
              </Button>
            </Card>
          )}

          {tab === 'sync' && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-fg">Synchronisation</h3>
              <label className="mt-4 flex items-center justify-between gap-4">
                <span>
                  <span className="block text-sm font-medium text-fg">Cloud sync</span>
                  <span className="block text-xs text-fg-muted">
                    Upload local conversations and files when online.
                  </span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={syncEnabled}
                  onClick={() => setSyncEnabled(!syncEnabled)}
                  className={cn(
                    'relative h-6 w-11 shrink-0 rounded-full transition-base',
                    syncEnabled ? 'bg-accent' : 'bg-surface-3',
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-base',
                      syncEnabled ? 'left-[22px]' : 'left-0.5',
                    )}
                  />
                </button>
              </label>
              <p className="mt-4 text-xs leading-relaxed text-fg-subtle">
                {conversations.length} local conversation(s). Connection: {isOnline ? 'online' : 'offline'}.
                Sync runs through the backend and respects organisation permissions.
              </p>
            </Card>
          )}

          {tab === 'organisation' && (
            <Card className="p-5">
              {user?.organisation ? (
                <>
                  <h3 className="text-sm font-semibold text-fg">{user.organisation.name}</h3>
                  <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Item k="Category" v={user.organisation.category} />
                    <Item k="Your role" v={user.orgRole?.replace('_', ' ') ?? 'member'} />
                  </dl>
                  <p className="mt-4 text-xs leading-relaxed text-fg-subtle">
                    Organisation settings are managed in the Organisation section.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-sm font-semibold text-fg">Join an organisation</h3>
                  <p className="mt-1 text-sm text-fg-muted">
                    Enter an invitation code issued by your administrator.
                  </p>
                  <div className="mt-4 flex max-w-md flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <Input
                        label="Invitation code"
                        name="settingsOrgCode"
                        value={orgCode}
                        onChange={(e) => setOrgCode(e.target.value)}
                        placeholder="e.g. BIZ-2026-TEAM"
                      />
                    </div>
                    <Button
                      onClick={() => {
                        const r = joinOrganisation(orgCode)
                        notify(r.message, r.ok ? 'success' : 'warning')
                        if (r.ok) setOrgCode('')
                      }}
                    >
                      Join
                    </Button>
                  </div>
                </>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{k}</dt>
      <dd className="mt-1 text-sm capitalize text-fg">{v}</dd>
    </div>
  )
}
