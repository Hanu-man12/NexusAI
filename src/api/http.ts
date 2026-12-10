/**
 * HTTP client for the FastAPI backend.
 *
 * The API base URL is configured through the VITE_API_BASE_URL environment
 * variable. When it is not set, the application runs against the MOCK adapter
 * (see src/api/mock) — never against fake data pretending to be a real server.
 */

export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''

export const API_CONFIGURED: boolean = API_BASE_URL.length > 0

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export class ApiNotConfiguredError extends Error {
  constructor(operation: string) {
    super(
      `Backend is not connected. "${operation}" requires the FastAPI backend. ` +
        `Set VITE_API_BASE_URL to enable live API calls.`,
    )
    this.name = 'ApiNotConfiguredError'
  }
}

export function requireApi(operation: string): void {
  if (!API_CONFIGURED) throw new ApiNotConfiguredError(operation)
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_CONFIGURED) throw new ApiNotConfiguredError(`GET ${path}`)
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })
  } catch {
    throw new ApiError('Could not reach the NEXUS AI backend. Check your connection.', 0)
  }
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    try {
      const body = (await response.json()) as { detail?: string }
      if (body?.detail) message = body.detail
    } catch {
      /* keep default message */
    }
    throw new ApiError(message, response.status)
  }
  return (await response.json()) as T
}
