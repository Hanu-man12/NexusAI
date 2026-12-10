import { storage } from './storage.service'
import type { AppMode, Conversation, DomainPack, User } from '@/types/models'

/**
 * Local session and app-state service.
 * Guest data stays local; signed-in sync happens only through the API layer.
 */

const KEYS = {
  user: 'session.user',
  mode: 'app.mode',
  conversations: 'local.conversations',
  installedDomains: 'local.domains',
  lastSync: 'sync.last',
} as const

export const localSession = {
  getUser(): User | null {
    return storage.get<User>(KEYS.user)
  },
  setUser(user: User | null) {
    if (user) storage.set(KEYS.user, user)
    else storage.remove(KEYS.user)
  },
  getMode(): AppMode {
    return storage.get<AppMode>(KEYS.mode) ?? 'online'
  },
  setMode(mode: AppMode) {
    storage.set(KEYS.mode, mode)
  },
  getConversations(): Conversation[] {
    return storage.get<Conversation[]>(KEYS.conversations) ?? []
  },
  setConversations(list: Conversation[]) {
    storage.set(KEYS.conversations, list)
  },
  getInstalledDomainIds(): string[] {
    return storage.get<string[]>(KEYS.installedDomains) ?? []
  },
  setInstalledDomainIds(ids: string[]) {
    storage.set(KEYS.installedDomains, ids)
  },
  getLastSync(): string | null {
    return storage.get<string>(KEYS.lastSync)
  },
  setLastSync(iso: string) {
    storage.set(KEYS.lastSync, iso)
  },
  clearAll() {
    Object.values(KEYS).forEach((k) => storage.remove(k))
  },
  /** Approximate local storage usage for the Sync Centre display. */
  getStorageUsageBytes(): number {
    let total = 0
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith('nexusai:')) {
        total += (localStorage.getItem(key) ?? '').length * 2 // UTF-16
      }
    }
    return total
  },
}

/** Domain pack catalog known to the frontend (display metadata only). */
export const DOMAIN_CATALOG: DomainPack[] = [
  { id: 'general', name: 'General Knowledge', description: 'Broad general-purpose assistant knowledge.', category: 'General', version: '1.4.0', sizeMB: 412, status: 'not-installed', availableOffline: true, source: 'personal' },
  { id: 'programming', name: 'Programming & Software', description: 'Languages, frameworks, algorithms and tooling.', category: 'Technology', version: '2.1.3', sizeMB: 640, status: 'not-installed', availableOffline: true, source: 'personal' },
  { id: 'mathematics', name: 'Mathematics', description: 'Algebra, calculus, statistics and applied maths.', category: 'STEM', version: '1.8.1', sizeMB: 385, status: 'not-installed', availableOffline: true, source: 'personal' },
  { id: 'medical', name: 'Medicine & Health Sciences', description: 'Clinical references and health science material.', category: 'Health', version: '3.0.2', sizeMB: 1180, status: 'not-installed', availableOffline: true, source: 'personal' },
  { id: 'law', name: 'Legal Studies', description: 'Statutes, case law summaries and legal reasoning.', category: 'Law', version: '2.2.0', sizeMB: 720, status: 'not-installed', availableOffline: true, source: 'personal' },
  { id: 'business', name: 'Business & Management', description: 'Strategy, operations, finance and marketing.', category: 'Business', version: '2.0.5', sizeMB: 530, status: 'not-installed', availableOffline: true, source: 'personal' },
]
