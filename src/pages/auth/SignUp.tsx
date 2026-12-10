import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthShell } from '@/components/layout/AuthShell'
import { OAuthButtons } from '@/components/common/OAuthButtons'
import { Input } from '@/components/common/Input'
import { Button } from '@/components/common/Button'
import { Divider } from '@/components/common/Divider'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { IconUser, IconLogout } from '@/components/common/Icons'
import type { UserCategory } from '@/types/models'
import { cn } from '@/utils/cn'

const CATEGORIES: Array<{ id: UserCategory; label: string; hint: string }> = [
  { id: 'personal', label: 'Personal', hint: 'For individual use, with offline domain packs.' },
  { id: 'education', label: 'Education Organisation', hint: 'Join with an institution invitation code.' },
  { id: 'business', label: 'Business Organisation', hint: 'Join with a company invitation code.' },
]

export function SignUp() {
  const { createAccount, continueAsGuest } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [category, setCategory] = useState<UserCategory>('personal')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (name.trim().length < 2) return setError('Enter your full name.')
    if (!email.includes('@')) return setError('Enter a valid email address.')
    if (password.length < 8) return setError('Choose a password of at least 8 characters.')
    setBusy(true)
    const result = await createAccount({ name, email, password, category })
    setBusy(false)
    if (result.ok) navigate('/onboarding')
    else {
      notify('Backend not connected. Creating a local guest-style session for you instead.', 'warning')
      // Without a backend we cannot create a real account. Fall back to a
      // clearly-labeled local session so onboarding can be explored.
      continueAsGuest()
      navigate('/onboarding')
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start with NEXUS AI in under a minute."
      footer={
        <span>
          Already have an account?{' '}
          <Link to="/signin" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Harshit Shaw"
          icon={<IconUser className="h-4 w-4" />}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          hint="Minimum 8 characters."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <fieldset>
          <legend className="text-sm font-medium text-fg">I am joining as</legend>
          <div className="mt-2 grid gap-2">
            {CATEGORIES.map((c) => (
              <label
                key={c.id}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-base',
                  category === c.id
                    ? 'border-accent bg-accent-soft'
                    : 'border-border-subtle hover:bg-surface-2',
                )}
              >
                <input
                  type="radio"
                  name="category"
                  value={c.id}
                  checked={category === c.id}
                  onChange={() => setCategory(c.id)}
                  className="mt-1 accent-[var(--nx-accent)]"
                />
                <span>
                  <span className="block text-sm font-medium text-fg">{c.label}</span>
                  <span className="block text-xs text-fg-muted">{c.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2.5 text-sm leading-relaxed text-danger">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy}>
          {busy ? 'Creating account…' : 'Create Account'}
        </Button>
      </form>

      <Divider>or</Divider>
      <OAuthButtons />
      <Divider>or</Divider>
      <Button
        type="button"
        variant="ghost"
        onClick={() => {
          continueAsGuest()
          navigate('/onboarding')
        }}
      >
        <IconLogout className="h-4 w-4" />
        Continue as Guest
      </Button>
    </AuthShell>
  )
}
