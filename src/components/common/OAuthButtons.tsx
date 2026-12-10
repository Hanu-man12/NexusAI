import { Button } from './Button'
import { useToast } from '@/contexts/ToastContext'
import { useAuth } from '@/contexts/AuthContext'
import { API_CONFIGURED } from '@/api/http'

/**
 * OAuth buttons. These call the FastAPI OAuth start-endpoints once the
 * backend is connected. Until then, clicking shows an honest status notice
 * instead of pretending a provider redirect happened.
 */

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2 3.7-5 3.7-8.6z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z" />
      <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z" />
      <path fill="#EA4335" d="M12 4.7c2.3 0 3.9 1 4.8 1.9l3.5-3.4C18.2 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.9 3.6-4.9 6.8-4.9z" />
    </svg>
  )
}

function LinkedInMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="#0A66C2" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z" />
    </svg>
  )
}

export function OAuthButtons() {
  const { beginOAuth } = useAuth()
  const { notify } = useToast()

  const handle = (provider: 'google' | 'linkedin') => {
    if (!API_CONFIGURED) {
      notify(
        `${provider === 'google' ? 'Google' : 'LinkedIn'} sign-in will be available once the NEXUS AI backend is connected.`,
        'info',
      )
    } else {
      beginOAuth(provider)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button variant="secondary" onClick={() => handle('google')} type="button">
        <GoogleMark />
        Continue with Google
      </Button>
      <Button variant="secondary" onClick={() => handle('linkedin')} type="button">
        <LinkedInMark />
        Continue with LinkedIn
      </Button>
    </div>
  )
}
