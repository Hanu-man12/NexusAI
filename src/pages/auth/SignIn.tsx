import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthShell } from '@/components/layout/AuthShell'
import { OAuthButtons } from '@/components/common/OAuthButtons'
import { Input } from '@/components/common/Input'
import { Button } from '@/components/common/Button'
import { Divider } from '@/components/common/Divider'
import { useAuth } from '@/contexts/AuthContext'
import { IconUser, IconLogout } from '@/components/common/Icons'

export function SignIn() {
  const { signIn, continueAsGuest } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!email.includes('@') || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.')
      return
    }
    setBusy(true)
    const result = await signIn(email, password)
    setBusy(false)
    if (result.ok) navigate('/onboarding')
    else setError(result.message)
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your NEXUS AI workspace."
      footer={
        <span>
          New to NEXUS AI?{' '}
          <Link to="/signup" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={<IconUser className="h-4 w-4" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2.5 text-sm leading-relaxed text-danger">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign In'}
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
      <p className="mt-3 text-center text-xs leading-relaxed text-fg-subtle">
        Guest sessions stay on this device. Conversations and files are saved locally and are
        not uploaded.
      </p>
    </AuthShell>
  )
}
