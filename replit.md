# IronLog — Gym Weight Tracker

## Overview

Full-stack gym weight tracking app (IronLog) with Clerk authentication, built on a pnpm monorepo.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Clerk (Replit-managed)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Artifacts

- `artifacts/gym-tracker` — React + Vite frontend (preview path: `/`)
- `artifacts/api-server` — Express API server (preview path: `/api`)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
  - After codegen, overwrite `lib/api-zod/src/index.ts` to only contain: `export * from "./generated/api";`
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Database Schema

- `workout_days` — User's workout days (Push Day, Pull Day, Leg Day, Arms Day, Chest and Back Day)
- `exercises` — Exercises per workout day, with target sets/reps and weight unit
- `workout_logs` — Individual workout log entries (weight used, sets, reps, completed flag)

## Features

- Track weight per exercise with full history and dates
- Workout days organized in fixed order (Push, Pull, Legs, Arms, Chest+Back)
- Progression nudges: suggests weight increase after 2+ weeks at same weight with 3+ completions
- Weight tweaking support when sets weren't fully completed
- Standard 3×8-10 rep scheme per exercise
- Per-user data secured via Clerk auth
- kg/lbs unit preference (stored in localStorage)

## Auth

Uses Replit-managed Clerk. Keys are auto-provisioned. Routes:
- `/sign-in` — Clerk sign-in page
- `/sign-up` — Clerk sign-up page

API routes protected by `requireAuth` middleware using `getAuth()` from `@clerk/express`.
