## Simulated AI-agent review (read-only) - Task #07

**Tool:** Claude Code (VS Code), model Claude Opus 5.5. **Mode:** read-only - the assistant could read the diff and run a throw-away verification test; it could not push, approve or merge.
**Perspectives:** security, performance, tests. Every claim was checked independently before being accepted.

| ID | Perspective | File:line | Severity | Claim | Verification | Status |
|----|-------------|-----------|----------|-------|--------------|--------|
| S1 | Security | `src/contract/contract.ts:74` | info | User input interpolated into message -> injection | Input must match `/^-?\d+$/` first; `"<b>1</b>"` -> `INVALID_DURATION`; React renders text | Unsupported |
| S2 | Security/correctness | `src/contract/contract.ts:74` | low | Huge values echoed wrongly (`Number()` precision) | `99999999999999999999` -> "100000000000000000000", `10^24` -> "1e+24" | **Confirmed** |
| S3 | Security | whole diff | info | No secrets / network / permissions added | diff + `git ls-files` reviewed | Confirmed (no issue) |
| P1 | Performance | `contract.ts:70-75` | info | Message built only on rejection path, O(1) | code reading, test time unchanged | Confirmed (no issue) |
| P2 | Performance/compat | `durationFeedback.test.ts:68` | low | `structuredClone` may be missing | exists in Node >= 17 (local v24.13.1); README requires 18+ | Unsupported |
| T1 | Tests | `sharedFixture.ts:21` | medium | T5 checks only `reasonCode` | new tests fail on old message (2 failed), pass on new | Confirmed -> addressed by PR |
| T2 | Tests | `src/App.tsx:59` | low | No UI/component test for the rendered message | no RTL in deps; checked by screenshots only | Confirmed (follow-up) |
| T3 | Tests | `durationFeedback.test.ts:30-32` | nit | Hard-coded `"120"` in assertions | intentional: locks user-visible text | Confirmed (kept) |
| T4 | Tests | `src/explain/contract.ts:59` | medium | Message change breaks Explain mapping | regex matches rule-engine text in `availability.ts:52` (unchanged); 21 explain tests pass | Unsupported |
| T5 | Tests | `durationFeedback.test.ts` | low | No test for `" 121"` / `"00121"` | both return `DURATION_TOO_LONG` "121 minutes" | Unverified (no defect) |

**Result:** 1 confirmed defect (S2), 3 unsupported claims rejected. This AI review does **not** replace the human review - approval must come from a teammate.
