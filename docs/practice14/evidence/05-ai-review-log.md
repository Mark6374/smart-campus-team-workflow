# Task #07 — Simulated AI-agent review of PR #3 (read-only)

- PR: https://github.com/Mark6374/smart-campus-team-workflow/pull/3 (`fix/duration-feedback` → `main`)
- Reviewed diff: `evidence/04-pr3-diff.patch` (commits 452e359, e2f3097), 2 files, +77 / −1
- AI assistant: Claude Code (VS Code extension), model Claude Opus 5.5 (`claude-opus-5-5`)
- Mode: **read-only**. The assistant was allowed to read the diff and repository files and to run a throw-away
  verification test outside the PR. It was not allowed to push, approve or merge.
- Date: 2026-12-03

## Prompt used

```
You are reviewing PR #3 in read-only mode. Do not edit files, push, approve or merge.
Review the diff from three perspectives and report each finding as:
ID | perspective | file:line | severity (high/medium/low/info) | claim | evidence.
1) Security reviewer: secrets, permissions, unsafe input handling, injection.
2) Performance reviewer: unnecessary work, regressions, hot paths.
3) Test reviewer: missing cases, weak assertions, coverage of AC1-AC6.
Context: AC1-AC6 of the Smart Campus checker; booking decisions and fictional data must not change.
```

## Findings and independent verification

Classification: **Confirmed** = reproduced by code reading + test/run; **Unverified** = plausible, not proven
in this session; **Unsupported** = checked and found false.

| ID | Perspective | File:line | Severity | AI claim | How it was verified | Status |
|----|-------------|-----------|----------|----------|---------------------|--------|
| S1 | Security | `src/contract/contract.ts:74` | info | Interpolating user input into the message could allow HTML/script injection. | `rawDuration` must match `/^-?\d+$/` (line 62) before line 74 is reached; `"<b>1</b>"` returns `INVALID_DURATION` (verification run). React renders the message as text, not HTML. | **Unsupported** |
| S2 | Security / correctness | `src/contract/contract.ts:74` | low | Very large inputs are echoed incorrectly because `Number()` loses precision. | Verification run: `"99999999999999999999"` → "Duration of **100000000000000000000** minutes…", `"1000000000000000000000000"` → "Duration of **1e+24** minutes…". The decision (`DURATION_TOO_LONG`) is still correct, only the echoed value is wrong. | **Confirmed** → fixed in commit b0eecf8 |
| S3 | Security | whole diff | info | No secrets, tokens, network calls or new permissions are added. | `git diff main..HEAD` reviewed; only a string template and a test file change; `git ls-files` has no `.env`/keys. | **Confirmed** (no issue) |
| P1 | Performance | `src/contract/contract.ts:70-75` | info | No performance impact: the message is built only on the rejection path, O(1). | Code reading; full test suite time unchanged (≈ 0.6–1 s). | **Confirmed** (no issue) |
| P2 | Performance / compat | `src/contract/durationFeedback.test.ts:68` | low | `structuredClone` may not exist in the test runtime. | `structuredClone` is a function in Node v24.13.1 (local) and in every Node ≥ 17; README requires Node 18+. | **Unsupported** |
| T1 | Tests | `src/contract/sharedFixture.ts:21` | medium | Existing case T5 checks only `reasonCode`, so the message could regress silently. | True for baseline; new tests fail on the old message (2 failed, `evidence/02-regression-test-before-fix.txt`) and pass on the new one. | **Confirmed** → addressed by this PR |
| T2 | Tests | `src/App.tsx:59` | low | There is no UI/component test; the UI appends `(reasonCode)` to the message and this is only checked manually. | No React testing library in `package.json`; behaviour checked by before/after screenshots only. | **Confirmed** (gap, out of scope — follow-up suggestion) |
| T3 | Tests | `src/contract/durationFeedback.test.ts:30-32` | low (nit) | Assertions hard-code `"120"` instead of using `MAX_BOOKING_MINUTES`. | Code reading. Hard-coding is intentional here: the test locks the user-visible text required by AC2. | **Confirmed** (kept as is, justified) |
| T4 | Tests | `src/explain/contract.ts:59` | medium | Changing the message breaks the "Explain availability" reason mapping. | The regex maps the rule-engine text `Booking cannot be longer than…` from `src/availability.ts:52`, which this PR does not touch; all 21 explain tests (16 + 5 regression) pass (72/72 total). | **Unsupported** |
| T5 | Tests | `src/contract/durationFeedback.test.ts` | low | No test for inputs with spaces or leading zeros (`" 121"`, `"00121"`). | Verification run: both return `DURATION_TOO_LONG` with "121 minutes". Behaviour is correct; adding a test is optional. | **Unverified** as a defect (behaviour OK, no test) |

## Summary

- 10 AI findings: **5 confirmed** (S2, S3, P1, T1, T2/T3 as nits), **1 unverified** (T5), **3 unsupported** (S1, P2, T4).
- Only one confirmed finding needed a code change: **S2** (echo of very large numbers). The author fixed it in commit b0eecf8 (pushed to the PR branch) with a
  regression test; checks after the fix: 73/73 tests, typecheck, lint, build all exit 0.
- No AI claim was accepted without an independent check; S1, P2 and T4 would have caused unnecessary work if
  accepted blindly.
- The AI review does **not** replace the human review: approval must come from a teammate.
