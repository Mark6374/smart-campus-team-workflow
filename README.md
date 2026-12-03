# Smart Campus Room Availability Checker

Client-only React + TypeScript + Vite demo with **fictional in-memory data** (no login, no database, no backend, no secrets).
This repository is used for Practice #14 (team workflow: issues → branch → pull request → code review → merge gate).

## Requirements

- Node.js 18+ and npm 9+

## Setup

```bash
git clone https://github.com/Mark6374/smart-campus-team-workflow.git
cd smart-campus-team-workflow
npm ci            # install exact dependency versions from package-lock.json
npm run dev       # start local dev server (http://localhost:5173)
```

## Tests and checks

```bash
npm test          # vitest: booking rules, shared contract (T1–T8), explanation feature
npm run typecheck # TypeScript, no emit
npm run lint      # ESLint
npm run build     # production build into dist/ (git-ignored)
```

All four commands must pass before a pull request can be merged.

## Acceptance criteria (shared)

| ID  | Rule |
|-----|------|
| AC1 | Start time is in the future. |
| AC2 | Duration is > 0 and ≤ 120 minutes. |
| AC3 | Overlapping bookings are unavailable (touching endpoints are allowed). |
| AC4 | A blocked room is unavailable. |
| AC5 | The result is clear; bookings remain unchanged. |
| AC6 | Invalid inputs show understandable feedback. |

## Structure

- `src/availability.ts` — deterministic booking rules. Single source of truth.
- `src/contract/contract.ts` — shared input/output contract: validation → `checkAvailability` → `{ available, reasonCode, message }`.
- `src/contract/sharedFixture.ts` — fictional bookings and the shared test cases.
- `src/explain/` — optional "Explain availability" feature (mock adapter, no network calls).
- `src/App.tsx` — UI only; displays the contract output.

## Team workflow

1. Open an issue with current behaviour, expected behaviour and acceptance criteria.
2. Create a branch from `main` (e.g. `fix/duration-feedback`); never push directly to `main`.
3. Commit with a message that references the issue (`Refs #1`, `Closes #2`).
4. Open a pull request, attach test evidence and request review from a teammate.
5. Merge only after human approval and passing checks.
