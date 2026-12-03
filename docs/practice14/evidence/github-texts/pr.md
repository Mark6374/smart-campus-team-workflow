## Summary
Improves the validation feedback for a booking longer than 120 minutes and adds a regression test for a 121-minute request.

Closes #1
Closes #2

## Problem
For duration `121` the app showed `Duration cannot be longer than 120 minutes.` - correct decision, but it did not repeat the requested value or say how to fix the input (AC6).

## Changes
| File | Change |
|------|--------|
| `src/contract/contract.ts` | Only the `DURATION_TOO_LONG` message text: now names the requested duration, the 120-minute limit and the allowed range 1-120. |
| `src/contract/durationFeedback.test.ts` | New: 9 regression tests (121 message, 180 uses real value, 0 / 120 boundaries, overlap / blocked / adjacent retest, bookings unchanged). |

Not changed: `src/availability.ts` (booking rules), `src/contract/sharedFixture.ts` (fictional bookings), `reasonCode` values, UI layout.

## Test evidence
| Check | main (baseline 6e71bc9) | this branch |
|-------|-------------------------|-------------|
| `npm test` | 63 passed | **72 passed** (63 + 9 new) |
| new tests on old message | 2 failed / 7 passed (proves the test catches the old text) | 9 passed |
| `npm run typecheck` | exit 0 | exit 0 |
| `npm run lint` | exit 0 | exit 0 |
| `npm run build` | exit 0 | exit 0 |

| Input (now 08:00, Lecture Hall A) | Expected | Observed |
|------|----------|----------|
| 10:30 + 0 min | `INVALID_DURATION` | `INVALID_DURATION` |
| 10:30 + 120 min | Available | Available (`AVAILABLE`) |
| 10:30 + 121 min | `DURATION_TOO_LONG` + clear message | `Duration of 121 minutes is too long. The maximum booking is 120 minutes - please choose between 1 and 120 minutes.` |
| 09:30 + 60 min | `OVERLAP` | `OVERLAP` |
| blocked room | `ROOM_BLOCKED` | `ROOM_BLOCKED` |
| 10:00 + 60 min (adjacent) | Available | `AVAILABLE` |

## Screenshots
Before / after (duration 121):

SCREENSHOTS_HERE

## Risks
- Low. Text-only change in one validation branch; decision logic untouched.
- `src/explain/contract.ts` maps the **rule-engine** text `Booking cannot be longer than...` (from `availability.ts`), not this contract message, so the explain feature is not affected - reviewer please double-check.
- Any external consumer that matched the old message text would need to use `reasonCode` instead.

## Review
Requesting review from a teammate (no self-approval). Merge only after human approval and green checks.
