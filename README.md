# NEXUS AI — Frontend

**One Intelligence. Every Workspace.**

A premium hybrid AI platform frontend for Personal Users, Educational Institutions and
Business Organisations. This repository contains the **website frontend only** (BCA
final-year project). The Android/iOS app and desktop app are future work.

## Stack

- **React 19** + **TypeScript** (strict)
- **Vite**
- **Tailwind CSS v4** (CSS-variable design tokens, dark + light themes)
- **React Router**

Backend (not included here): Python **FastAPI**, **PostgreSQL**, **Qdrant**, **Ollama**
(local inference), **AWS** (cloud storage).

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # typecheck + production build
npm run preview  # preview the production build
```

## Backend integration

The API base URL is configured through the environment:

```
VITE_API_BASE_URL=http://localhost:8000   # FastAPI backend
```

Copy `.env.example` to `.env` and set the URL. **When it is empty, the app runs without
a backend**: every operation that requires the API throws `ApiNotConfiguredError` and the
UI shows an honest "backend not connected" state. Mock behaviour is isolated in
`src/api/mock/` and is never mixed with real API responses.

API service modules live in `src/api/services.ts` (auth, organisation, conversations,
documents, analytics, domain packs, sync). All calls go through `src/api/http.ts`.

## Architecture

```
src/
  api/            FastAPI service layer + http client + mock adapter
  components/
    common/       Button, Input, Card, Badge, states, icons, theme toggle
    layout/       AppLayout, Sidebar, Topbar, AuthShell
    chat/         WelcomeScreen, MessageItem, Composer
  contexts/       Theme, Toast, Auth, Conversations
  hooks/          useConversationMessages
  pages/          landing, auth, onboarding, workspace, documents,
                  analytics, domains, sync, settings, organisation
  services/       storage abstraction + local session
  types/          domain models
  utils/          csv parsing, formatting, helpers
```

Design decisions for future mobile packaging:

- No browser-specific dependencies; UI components are modular.
- All persistence goes through `services/storage.service.ts` (swappable abstraction).
- API communication is independent of UI components.

## Key behaviours

- **Guest mode** — sessions stay local; nothing is uploaded.
- **Onboarding** — personal users pick an offline domain; organisation users join with
  an invitation code (a Google/LinkedIn login alone never grants membership).
- **Online/Offline mode** — visible indicator in the workspace top bar.
- **Domain packs** — ZIP packages are verified, extracted and indexed by the backend's
  resource manager; the frontend only displays status.
- **Role-based access** — navigation and route guards differ per role (student, teacher,
  employee, administrators, super admin). Real authorisation is enforced by FastAPI.
- **Analytics** — CSV preview, column info, missing values and statistics are computed
  locally from the user's actual file; charts render only with real data.

## Mock organisation codes (UI development only)

| Code | Organisation | Role |
| --- | --- | --- |
| `EDU-2026-CAMPUS` | Northfield Institute of Technology | Student |
| `EDU-2026-FACULTY` | Northfield Institute of Technology | Teacher |
| `EDU-2026-ADMIN` | Northfield Institute of Technology | Institution Admin |
| `BIZ-2026-TEAM` | Vertex Analytics Ltd | Employee |
| `BIZ-2026-ADMIN` | Vertex Analytics Ltd | Business Admin |
| `NEXUS-PLATFORM-ADMIN` | NEXUS AI Platform | Super Admin |

Use these during onboarding (or in Settings → Organisation) to explore each role's
dashboard. They are removed once the real organisation API is connected.
