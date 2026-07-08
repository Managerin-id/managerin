# Managerin

An all-in-one musician management web app for gigging session players and band members. Manage your career, bands, calendars, gigs, and song library — all in one dark-themed, mobile-first interface.

## Run & Operate

- `pnpm --filter @workspace/managerin run dev` — run the frontend (port assigned by workflow)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, TailwindCSS, Framer Motion, wouter (routing)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — Single source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle DB schemas (profiles, bands, gigs, songs, setlists, etc.)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/managerin/src/` — React frontend (pages, components, hooks)

## Features

1. **Career Dashboard** — Upcoming gigs count, active bands, song library stats, next gig card, recent activity feed
2. **Backstage Mode** (`/backstage/:bandId`) — Band hub with tabs: Events, Setlists, Roster, Activity Log
3. **Three-type Calendar** (`/calendar`) — Color-coded month view: Gigs (amber), Band Events (teal), Private blocks (purple)
4. **System Gigs** (`/gigs`) — Job vacancy board with escrow indicators, apply-for-gig flow
5. **Song Library** (`/songs`) — Searchable/filterable library with inline chord notation viewer (`[Am]` syntax)
6. **Chord/Lyric Viewer** (`/songs/:id`) — Stage-ready display with chords rendered above lyrics, adjustable text size

## Architecture decisions

- OpenAPI-first: all API contracts defined in `lib/api-spec/openapi.yaml`, codegen produces React Query hooks and Zod schemas
- Single profile model (no auth): app assumes one musician per instance, profile auto-created on first request
- Band-scoped operations: nested routes (members, events, setlists) enforce `bandId` ownership checks to prevent cross-band mutations
- Dashboard `nextGig` is nullable (no upcoming gigs is valid empty state)
- Calendar upper-bound filtering enforced in-app after DB query

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, run codegen before building frontend or server
- The `DashboardSummary.nextGig` field is nullable — always check before rendering
- Band seeding may produce duplicate rows if seed script runs twice; clean with `DELETE FROM bands`
- Calendar `/calendar/all` month param format: `"YYYY-MM"` (e.g. `"2025-07"`)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
