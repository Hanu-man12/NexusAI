import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AppMode, OrgRole, User, UserCategory } from '@/types/models'
import { localSession } from '@/services/auth.service'
import { authService, organisationService } from '@/api/services'
import { ApiError, API_CONFIGURED } from '@/api/http'
import { uid } from '@/utils/id'
import { addNetworkListener, getNetworkStatus } from '@/platform/capacitor'

interface JoinOrgResult {
  ok: boolean
  message: string
}

interface AuthContextValue {
  user: User | null
  /** Onboarding is complete once a personal domain is chosen or an org is joined. */
  onboarded: boolean
  mode: AppMode
  setMode: (m: AppMode) => void
  isOnline: boolean
  signIn: (email: string, password: string) => Promise<{ ok: boolean; message: string }>
  createAccount: (payload: {
    name: string
    email: string
    password: string
    category: UserCategory
  }) => Promise<{ ok: boolean; message: string }>
  continueAsGuest: () => void
  beginOAuth: (provider: 'google' | 'linkedin') => void
  /**
   * Join an organisation with an invitation code. A Google/LinkedIn login
   * alone never grants organisation membership; membership requires this
   * explicit code exchange (enforced by the backend in production).
   */
  joinOrganisation: (code: string) => JoinOrgResult
  choosePersonalDomain: (domainId: string) => void
  completeOnboarding: () => void
  signOut: () => void
  canAccess: (path: string) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

const ONBOARD_KEY = 'onboarding.complete'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => localSession.getUser())
  const [onboarded, setOnboarded] = useState<boolean>(() => {
    const u = localSession.getUser()
    return u ? (storageGetOnboarded() ?? false) : false
  })
  const [mode, setModeState] = useState<AppMode>(() => localSession.getMode())
  const [isOnline, setIsOnline] = useState<boolean>(() => navigator.onLine)

  useEffect(() => {
    // Use Capacitor Network plugin on Android; fall back to browser events on web.
    void getNetworkStatus().then(({ connected }) => setIsOnline(connected))
    const remove = addNetworkListener((connected) => setIsOnline(connected))
    return remove
  }, [])

  const setMode = useCallback((m: AppMode) => {
    setModeState(m)
    localSession.setMode(m)
  }, [])

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; message: string }> => {
      if (!API_CONFIGURED) {
        return {
          ok: false,
          message:
            'Sign-in requires the NEXUS AI backend, which is not connected yet. Use “Continue as Guest” to explore the interface locally.',
        }
      }
      try {
        const { user: u } = await authService.signIn(email, password)
        setUser(u)
        localSession.setUser(u)
        return { ok: true, message: 'Signed in.' }
      } catch (e) {
        return { ok: false, message: e instanceof ApiError ? e.message : 'Sign-in failed.' }
      }
    },
    [],
  )

  const createAccount = useCallback(
    async (payload: {
      name: string
      email: string
      password: string
      category: UserCategory
    }): Promise<{ ok: boolean; message: string }> => {
      if (!API_CONFIGURED) {
        return {
          ok: false,
          message:
            'Account creation requires the NEXUS AI backend, which is not connected yet. Use “Continue as Guest” to explore the interface locally.',
        }
      }
      try {
        const { user: u } = await authService.createAccount(payload)
        setUser(u)
        localSession.setUser(u)
        return { ok: true, message: 'Account created.' }
      } catch (e) {
        return { ok: false, message: e instanceof ApiError ? e.message : 'Account creation failed.' }
      }
    },
    [],
  )

  const continueAsGuest = useCallback(() => {
    const guest: User = {
      id: uid('guest'),
      name: 'Guest',
      email: null,
      category: 'personal',
      isGuest: true,
      avatarInitials: 'GU',
    }
    setUser(guest)
    localSession.setUser(guest)
  }, [])

  const beginOAuth = useCallback((provider: 'google' | 'linkedin') => {
    // Prepared for FastAPI OAuth endpoints (/auth/google/start, /auth/linkedin/start).
    // Not connected: the UI shows an honest notice instead of a fake redirect.
    void provider
  }, [])

  const joinOrganisation = useCallback(
    (code: string): JoinOrgResult => {
      if (!user) return { ok: false, message: 'Sign in first.' }
      const result = organisationService.validateInviteCode(code)
      if (!result) {
        return {
          ok: false,
          message:
            'That invitation code is not recognised. Codes are issued by your organisation administrator.',
        }
      }
      const updated: User = {
        ...user,
        category: result.organisation.category,
        orgRole: result.role as OrgRole,
        organisation: result.organisation,
      }
      setUser(updated)
      localSession.setUser(updated)
      setOnboarded(true)
      setOnboardedKey(true)
      return { ok: true, message: `Joined ${result.organisation.name}.` }
    },
    [user],
  )

  const choosePersonalDomain = useCallback(
    (domainId: string) => {
      localSession.setInstalledDomainIds([domainId])
    },
    [],
  )

  const completeOnboarding = useCallback(() => {
    setOnboarded(true)
    setOnboardedKey(true)
  }, [])

  const signOut = useCallback(() => {
    // Guests and signed-in users alike: session data stays local until synced
    // through the backend. Clearing only the session, not local conversations.
    localSession.setUser(null)
    setUser(null)
    setOnboarded(false)
    setOnboardedKey(false)
  }, [])

  const canAccess = useCallback(
    (path: string): boolean => {
      if (!user) return false
      const role: string = user.orgRole ?? 'personal'
      // Organisation dashboard is admin-only; other routes are available to
      // every role with the shown navigation filtered per role.
      if (path === '/app/organisation') {
        return (
          role === 'institution_admin' ||
          role === 'business_admin' ||
          role === 'super_admin'
        )
      }
      return true
    },
    [user],
  )

  const value = useMemo(
    () => ({
      user,
      onboarded,
      mode,
      setMode,
      isOnline,
      signIn,
      createAccount,
      continueAsGuest,
      beginOAuth,
      joinOrganisation,
      choosePersonalDomain,
      completeOnboarding,
      signOut,
      canAccess,
    }),
    [
      user,
      onboarded,
      mode,
      setMode,
      isOnline,
      signIn,
      createAccount,
      continueAsGuest,
      beginOAuth,
      joinOrganisation,
      choosePersonalDomain,
      completeOnboarding,
      signOut,
      canAccess,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function storageGetOnboarded(): boolean | null {
  try {
    const raw = localStorage.getItem('nexusai:' + ONBOARD_KEY)
    return raw ? (JSON.parse(raw) as boolean) : null
  } catch {
    return null
  }
}

function setOnboardedKey(v: boolean) {
  try {
    localStorage.setItem('nexusai:' + ONBOARD_KEY, JSON.stringify(v))
  } catch {
    /* noop */
  }
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
