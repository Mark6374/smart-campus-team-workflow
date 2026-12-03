## Problem
When a student requests a booking longer than the limit (e.g. **121 minutes**), the app rejects it correctly, but the feedback is generic and does not tell the student *what they entered* or *what to change*.

## Steps to reproduce
1. `npm ci && npm run dev`, open the app.
2. Select any room, start time `10:30`, duration `121`.
3. Press **Check availability**.

## Current behavior
Validation message: `Duration cannot be longer than 120 minutes. (DURATION_TOO_LONG)`
- The requested value (121) is not mentioned.
- No hint about the allowed range or how to fix the input.

## Expected behavior
A clear, actionable message that names the requested duration, the limit and the fix, for example:
`Duration of 121 minutes is too long. The maximum booking is 120 minutes - please choose between 1 and 120 minutes.`

## Acceptance criteria
- [ ] AC2/AC6: for any duration > 120 the message contains the requested value, the 120-minute limit and the allowed range 1-120.
- [ ] `reasonCode` stays `DURATION_TOO_LONG`; `available` stays `false` (booking decision unchanged).
- [ ] 120 minutes is still accepted; 0 minutes still returns `INVALID_DURATION`.
- [ ] Booking logic (`src/availability.ts`) and fictional booking data are **not** modified.
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` pass.

## Scope
Small: validation message in `src/contract/contract.ts` only. Regression test is tracked separately in #2.

Owner: @Mark6374 (author). Reviewer: teammate (to be assigned).
