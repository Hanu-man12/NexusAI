export type UserCategory = 'personal' | 'education' | 'business'

export type OrgRole =
  | 'student'
  | 'teacher'
  | 'institution_admin'
  | 'employee'
  | 'business_admin'
  | 'super_admin'

export interface Organisation {
  id: string
  name: string
  category: 'education' | 'business'
  code: string
}

export interface User {
  id: string
  name: string
  email: string | null
  category: UserCategory
  isGuest: boolean
  orgRole?: OrgRole
  organisation?: Organisation
  avatarInitials: string
}

export type MessageRole = 'user' | 'assistant'

export type MessageStatus = 'sending' | 'complete' | 'error'

export interface ChatMessage {
  id: string
  conversationId: string
  role: MessageRole
  content: string
  createdAt: string
  status: MessageStatus
  errorMessage?: string
  attachments?: string[]
}

export interface Conversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  mode: AppMode
  messageCount: number
}

export type AppMode = 'online' | 'offline'

export type SyncState = 'online' | 'synced' | 'sync-pending' | 'syncing' | 'offline' | 'error'

export interface DomainPack {
  id: string
  name: string
  description: string
  category: string
  version: string
  sizeMB: number
  status: 'not-installed' | 'installing' | 'installed'
  availableOffline: boolean
  source: 'personal' | 'organisation'
}

export interface DatasetColumn {
  name: string
  type: 'number' | 'text' | 'date' | 'boolean'
  missing: number
  unique: number
}

export interface DatasetSummary {
  rows: number
  columns: number
  fileName: string
  columnInfo: DatasetColumn[]
}

export interface ActivityLogEntry {
  id: string
  actor: string
  action: string
  timestamp: string
}
