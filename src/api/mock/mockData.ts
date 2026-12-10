/**
 * MOCK DATA — used ONLY when VITE_API_BASE_URL is not configured.
 *
 * This data exists so the UI can be developed without the FastAPI backend.
 * It is never mixed with real API responses: the service layer throws
 * ApiNotConfiguredError for any operation that would require the backend,
 * and these constants only provide display metadata (catalogs, role
 * permission definitions), not fabricated AI answers or fake success states.
 */

import type { DomainPack, OrgRole, UserCategory } from '@/types/models'
import { DOMAIN_CATALOG } from '@/services/auth.service'

/** Mock organisation invitation codes (UI development only). */
export const MOCK_ORG_CODES: Record<
  string,
  { name: string; category: 'education' | 'business'; role: OrgRole }
> = {
  'EDU-2026-CAMPUS': { name: 'Northfield Institute of Technology', category: 'education', role: 'student' },
  'EDU-2026-FACULTY': { name: 'Northfield Institute of Technology', category: 'education', role: 'teacher' },
  'EDU-2026-ADMIN': { name: 'Northfield Institute of Technology', category: 'education', role: 'institution_admin' },
  'BIZ-2026-TEAM': { name: 'Vertex Analytics Ltd', category: 'business', role: 'employee' },
  'BIZ-2026-ADMIN': { name: 'Vertex Analytics Ltd', category: 'business', role: 'business_admin' },
  'NEXUS-PLATFORM-ADMIN': { name: 'NEXUS AI Platform', category: 'business', role: 'super_admin' },
}

/** Role → navigation permission map used by the frontend route guards. */
export const ROLE_NAV: Record<OrgRole | 'personal', string[]> = {
  personal: ['/app', '/app/documents', '/app/analytics', '/app/domains', '/app/sync', '/app/settings'],
  student: ['/app', '/app/documents', '/app/analytics', '/app/sync', '/app/settings'],
  teacher: ['/app', '/app/documents', '/app/analytics', '/app/domains', '/app/sync', '/app/settings'],
  employee: ['/app', '/app/documents', '/app/analytics', '/app/domains', '/app/sync', '/app/settings'],
  institution_admin: ['/app', '/app/organisation', '/app/domains', '/app/documents', '/app/analytics', '/app/sync', '/app/settings'],
  business_admin: ['/app', '/app/organisation', '/app/domains', '/app/documents', '/app/analytics', '/app/sync', '/app/settings'],
  super_admin: ['/app', '/app/organisation', '/app/domains', '/app/documents', '/app/analytics', '/app/sync', '/app/settings'],
}

export function availableDomainPacks(): DomainPack[] {
  return DOMAIN_CATALOG
}

export function orgCategoryFor(category: UserCategory): string {
  switch (category) {
    case 'education':
      return 'Education'
    case 'business':
      return 'Business'
    default:
      return 'Personal'
  }
}
