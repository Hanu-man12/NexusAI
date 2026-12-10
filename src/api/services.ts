/**
 * API service layer. Every backend call the UI needs lives here.
 *
 * When VITE_API_BASE_URL is unset, each method that requires the backend
 * throws ApiNotConfiguredError so the UI can show an honest "backend not
 * connected" state instead of fabricated data.
 */

import { apiFetch, requireApi } from './http'
import { MOCK_ORG_CODES, availableDomainPacks } from './mock/mockData'
import type {
  ActivityLogEntry,
  ChatMessage,
  DomainPack,
  Organisation,
  OrgRole,
  User,
} from '@/types/models'

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------

export const authService = {
  /** Exchange email/password credentials for a session token. */
  signIn(email: string, _password: string): Promise<{ user: User; token: string }> {
    requireApi('Sign in')
    return apiFetch('/auth/sign-in', {
      method: 'POST',
      body: JSON.stringify({ email, password: _password }),
    })
  },
  createAccount(payload: { name: string; email: string; password: string; category: string }): Promise<{
    user: User
    token: string
  }> {
    requireApi('Create account')
    return apiFetch('/auth/sign-up', { method: 'POST', body: JSON.stringify(payload) })
  },
  googleSignIn(): Promise<{ user: User; token: string }> {
    requireApi('Continue with Google')
    // In the live implementation this will redirect to the backend's
    // /auth/google/start OAuth endpoint.
    return apiFetch('/auth/google/start', { method: 'POST' })
  },
  linkedInSignIn(): Promise<{ user: User; token: string }> {
    requireApi('Continue with LinkedIn')
    return apiFetch('/auth/linkedin/start', { method: 'POST' })
  },
  signOut(): Promise<void> {
    requireApi('Sign out')
    return apiFetch('/auth/sign-out', { method: 'POST' }).then(() => undefined)
  },
}

// ---------------------------------------------------------------------------
// Organisation membership
// ---------------------------------------------------------------------------

export const organisationService = {
  /** Validate an invitation code and return org info + assigned role. */
  validateInviteCode(code: string): { organisation: Organisation; role: OrgRole } | null {
    // MOCK: organisation codes are resolved locally until the backend exists.
    const match = MOCK_ORG_CODES[code.trim().toUpperCase()]
    if (!match) return null
    return {
      organisation: {
        id: `org_${match.category}_${code.trim().toUpperCase()}`,
        name: match.name,
        category: match.category,
        code: code.trim().toUpperCase(),
      },
      role: match.role,
    }
  },
  listMembers(): Promise<Array<{ id: string; name: string; email: string; role: string; status: string }>> {
    requireApi('Member management')
    return apiFetch('/organisation/members')
  },
  listActivityLogs(): Promise<ActivityLogEntry[]> {
    requireApi('Activity logs')
    return apiFetch('/organisation/activity-logs')
  },
}

// ---------------------------------------------------------------------------
// Conversations / AI
// ---------------------------------------------------------------------------

export interface AiRequest {
  conversationId: string
  message: string
  mode: 'online' | 'offline'
  attachments?: Array<{ name: string; size: number }>
}

export const conversationService = {
  listConversations(): Promise<Array<{ id: string; title: string; updatedAt: string }>> {
    requireApi('Conversation history')
    return apiFetch('/conversations')
  },
  /** Send a message to the AI backend (cloud or local runtime). */
  sendMessage(req: AiRequest): Promise<ChatMessage> {
    requireApi('AI response')
    return apiFetch('/ai/chat', { method: 'POST', body: JSON.stringify(req) })
  },
  regenerate(conversationId: string): Promise<ChatMessage> {
    requireApi('Regenerate response')
    return apiFetch(`/conversations/${conversationId}/regenerate`, { method: 'POST' })
  },
}

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

export const documentService = {
  uploadDocument(file: File): Promise<{ id: string; pages: number; summary: string }> {
    requireApi('Document analysis')
    const form = new FormData()
    form.append('file', file)
    return fetch(`${import.meta.env.VITE_API_BASE_URL}/documents/upload`, {
      method: 'POST',
      body: form,
    }).then((r) => {
      if (!r.ok) throw new Error('Upload failed')
      return r.json() as Promise<{ id: string; pages: number; summary: string }>
    })
  },
  askAboutDocument(documentId: string, question: string): Promise<{ answer: string }> {
    requireApi('Ask about document')
    return apiFetch(`/documents/${documentId}/ask`, {
      method: 'POST',
      body: JSON.stringify({ question }),
    })
  },
}

// ---------------------------------------------------------------------------
// Data analysis
// ---------------------------------------------------------------------------

export const analyticsService = {
  uploadDataset(file: File): Promise<{ datasetId: string; insights: string[] }> {
    requireApi('AI dataset insights')
    const form = new FormData()
    form.append('file', file)
    return fetch(`${import.meta.env.VITE_API_BASE_URL}/analytics/upload`, {
      method: 'POST',
      body: form,
    }).then((r) => {
      if (!r.ok) throw new Error('Upload failed')
      return r.json() as Promise<{ datasetId: string; insights: string[] }>
    })
  },
  generateChart(datasetId: string, config: { x: string; y: string }): Promise<{ chartUrl: string }> {
    requireApi('AI chart generation')
    return apiFetch(`/analytics/${datasetId}/charts`, {
      method: 'POST',
      body: JSON.stringify(config),
    })
  },
}

// ---------------------------------------------------------------------------
// Domain packs
// ---------------------------------------------------------------------------

export interface DomainInstallStatus {
  packId: string
  phase: 'verifying' | 'extracting' | 'indexing' | 'complete' | 'error'
  progress: number
  message: string
}

export const domainService = {
  listAvailablePacks(): DomainPack[] {
    // Catalog metadata comes from the app distribution; no backend needed.
    return availableDomainPacks()
  },
  /**
   * Request installation of a domain ZIP pack. The backend verifies,
   * extracts to the domain-resource directory and prepares the knowledge
   * index. The frontend only polls status.
   */
  installPack(packId: string): Promise<DomainInstallStatus> {
    requireApi('Domain pack installation')
    return apiFetch(`/domain-packs/${packId}/install`, { method: 'POST' })
  },
  getInstallStatus(packId: string): Promise<DomainInstallStatus> {
    requireApi('Domain pack installation')
    return apiFetch(`/domain-packs/${packId}/install/status`)
  },
}

// ---------------------------------------------------------------------------
// Synchronisation
// ---------------------------------------------------------------------------

export const syncService = {
  syncNow(): Promise<{ synced: number }> {
    requireApi('Synchronisation')
    return apiFetch('/sync', { method: 'POST' })
  },
  getLocalRuntimeStatus(): Promise<{ available: boolean; model: string }> {
    requireApi('Local AI runtime status')
    return apiFetch('/local/runtime-status')
  },
}
