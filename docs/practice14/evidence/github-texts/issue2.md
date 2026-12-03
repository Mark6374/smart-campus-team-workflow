## Problem
There is no test that locks the **wording** of the over-limit duration feedback. The existing case T5 only checks `reasonCode`, so the message could silently regress back to a generic text.

## Related
Depends on / verifies #1.

## What to add
A focused regression test for a **121-minute** request (shared fixture: start `10:30`, simulated now `08:00`, fictional bookings 09:00-10:00 and 13:00-14:00).

## Acceptance criteria
- [ ] Test for duration `121`: `available === false`, `reasonCode === "DURATION_TOO_LONG"`.
- [ ] Message mentions `121`, `120` and the allowed range `1 and 120`.
- [ ] Boundary checks stay green: `0` -> `INVALID_DURATION`, `120` -> accepted.
- [ ] Booking data are unchanged after the check (deep-equal before/after, fixture stays frozen).
- [ ] Only test files change; no production logic changes in this issue.
- [ ] `npm test` passes and the output is attached to the PR.

Owner: @Mark6374. Reviewer: teammate (to be assigned).
