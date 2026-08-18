# mr.Checkers

Offline Uzbek-language Android checkers game by Azizbek with local AI, two-player mode, damka promotion, statistics, settings, and local save.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/mr-checkers/app/index.tsx` — Uzbek mobile screens and board UI
- `artifacts/mr-checkers/context/GameContext.tsx` — local game state, persistence orchestration, settings, and AI turns
- `artifacts/mr-checkers/lib/checkers.ts` — checkers rules, captures, promotion, and minimax AI
- `artifacts/mr-checkers/lib/storage.ts` — AsyncStorage persistence
- `artifacts/mr-checkers/constants/colors.ts` — light/dark product palette
- `artifacts/mr-checkers/app.json` — Android package and app metadata

## Architecture decisions

- Gameplay is fully local and uses AsyncStorage; the API server is not involved in a match.
- The UI uses short-range kings in all four diagonal directions, with mandatory captures and chain capture continuation.
- The AI evaluates complete turn sequences and uses a bounded local minimax search for Hard mode.
- The original icon and short board-click sound are stored as replaceable app assets.

## Product

mr.Checkers supports offline AI and same-device two-player matches, promotion to damka with a crown effect, local statistics, settings, tutorials, and resumable games.

## User preferences

- Interface copy should remain in Uzbek unless the user asks for another language.

## Gotchas

- Use the managed `artifacts/mr-checkers: expo` workflow; do not start Expo directly with a shell command.
- APK/AAB builds require an Android-capable build environment; the Replit Expo publishing flow currently targets iOS.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
