# Task #08 — Hypothetical background-agent task for Issue #2

> Design only. No background agent was actually run; no paid agent access was used.

## Task card (what the agent receives)

```
TASK: Issue #2 - add a regression test for a 121-minute request
REPO: github.com/Mark6374/smart-campus-team-workflow (public, fictional data only)
BASE: main @ 6e71bc9          WORK BRANCH: agent/issue-2-regression-test (new, created by the agent)

GOAL
Add a focused vitest regression test proving that duration "121" returns
available=false, reasonCode="DURATION_TOO_LONG", and a message that mentions 121, 120
and "between 1 and 120". Keep 0 -> INVALID_DURATION and 120 -> AVAILABLE green.
Prove the fictional bookings are unchanged after the checks.

ALLOWED FILES (write):   src/contract/durationFeedback.test.ts   (new file only)
ALLOWED FILES (read):    src/**, package.json, README.md, AGENTS.md
FORBIDDEN FILES:         src/availability.ts, src/contract/sharedFixture.ts, src/roomData.ts,
                         package.json, package-lock.json, .github/**, any .env*, any config
ALLOWED COMMANDS:        git status/diff/log/checkout -b/add/commit/push (work branch only),
                         npm ci, npm test, npm run typecheck, npm run lint, npm run build
FORBIDDEN COMMANDS:      npm install <pkg>, git push to main, git push --force, gh pr merge,
                         any deploy / publish command, curl/wget to external hosts
RUNTIME / SANDBOX:       isolated cloud container, Node 20, repo clone only, no secrets mounted,
                         network limited to the npm registry during `npm ci`, 20-minute limit,
                         max 3 test-fix iterations, then stop and report
DATA:                    fictional fixture only (Lecture Hall A, 09:00-10:00, 13:00-14:00, now 08:00)

DELIVERABLES (all required)
1. branch agent/issue-2-regression-test pushed to origin
2. unified diff of the change (only the allowed file)
3. full logs of npm test / typecheck / lint / build (exit codes visible)
4. a run of the new test against the OLD message to show it fails (red) before the fix
5. a draft pull request into main with: problem, changed files, test evidence, risks,
   "Closes #2", and the label `tests`

STOP CONDITIONS
- a forbidden file would need to change -> stop and report why
- a test outside the new file fails -> stop, do not "fix" production code
- anything asks for credentials, tokens or production access -> stop
```

## Safeguards

| Risk | Safeguard |
|------|-----------|
| Agent changes booking logic to make the test pass | Write access only to the new test file; diff is checked by a human; `src/availability.ts` is forbidden |
| Leaked secrets | No secrets in the sandbox; `.env*` forbidden; repository already ignores `.env*`, `*.pem`, `*.key` |
| Production access / deployment | No deploy credentials, network blocked except npm registry, deploy commands forbidden |
| Direct merge to main | Agent token has no merge right; ruleset on `main` requires a PR + 1 human approval and blocks force pushes |
| Supply-chain change | `package.json` / lock file forbidden; `npm ci` uses the existing lock file only |
| Endless loop / cost | 20-minute limit, 3 iterations, then stop with a report |
| Hallucinated results | Logs must contain real commands and exit codes; reviewer reruns `npm test` locally before approving |

## Human approval steps

1. Reviewer (teammate, not the person who started the agent) opens the draft PR.
2. Checks the diff: only `src/contract/durationFeedback.test.ts` changed, no secrets, no unrelated code.
3. Reruns `npm ci && npm test && npm run typecheck && npm run lint && npm run build` locally.
4. Confirms the "red before / green after" evidence and the acceptance criteria of Issue #2.
5. Leaves at least two comments, waits for answers, then **Approve** or **Request changes**.
6. Only after approval and green checks: squash-merge, Issue #2 closes automatically.

## Rollback steps

1. If a problem is found after merge: `git revert <merge-commit>` on a new branch, open a revert PR,
   get one approval, merge. No force push to `main`.
2. Re-open Issue #2 with a link to the revert PR and the failing evidence.
3. Delete the agent branch; record what went wrong in the issue.
4. Since nothing is deployed by the agent, no production rollback is needed.

## Comparison with what was actually done

In this practice the change for Issue #2 was written by me with an AI assistant in the IDE
(not a background agent) on branch `fix/duration-feedback`, and the same gates were applied:
issue → branch → commits referencing the issues → PR #3 → AI review (read-only) → waiting for a human
reviewer. The PR is not merged.
