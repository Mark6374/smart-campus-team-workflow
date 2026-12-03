const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  WidthType, ImageRun, AlignmentType, BorderStyle, ExternalHyperlink, ShadingType,
} = require("docx");

const ROOT = "/Users/Mark/Desktop/Учеба/Software/practice14";
const SHOTS = path.join(ROOT, "screenshots");
const OUT = path.join(ROOT, "Practice_14_Report.docx");
const PENDING = process.env.RULESET_ACTIVE !== "1";

const FONT = "Times New Roman";
let tableNo = 0, figNo = 0;
const body = [];

const run = (t, o = {}) => new TextRun({ text: t, font: FONT, size: o.size || 24, bold: o.bold, italics: o.italics });
const rich = (s, o = {}) => {
  // **bold** segments
  return s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((part) =>
    part.startsWith("**") ? run(part.slice(2, -2), { ...o, bold: true }) : run(part, o));
};
const p = (s, o = {}) => body.push(new Paragraph({ children: rich(s, o), spacing: { after: 120, line: 300 }, alignment: o.align }));
const h1 = (s) => body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run(s, { size: 30, bold: true })], spacing: { before: 300, after: 160 } }));
const h2 = (s) => body.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run(s, { size: 26, bold: true })], spacing: { before: 200, after: 120 } }));
const li = (s) => body.push(new Paragraph({ children: rich(s), bullet: { level: 0 }, spacing: { after: 80, line: 280 } }));
const link = (label, url) => body.push(new Paragraph({ spacing: { after: 80 }, children: [run(label + ": "), new ExternalHyperlink({ link: url, children: [new TextRun({ text: url, font: FONT, size: 24, style: "Hyperlink" })] })] }));

const border = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(caption, header, rows, widths) {
  tableNo++;
  body.push(new Paragraph({ children: [run(`Table ${tableNo}. ${caption}`, { italics: true, size: 22 })], spacing: { before: 120, after: 60 } }));
  const total = 9638;
  const w = widths || header.map(() => Math.floor(100 / header.length));
  const mk = (cells, isHead) => new TableRow({
    tableHeader: isHead,
    children: cells.map((c, i) => new TableCell({
      borders,
      width: { size: Math.round((w[i] / 100) * total), type: WidthType.DXA },
      shading: isHead ? { type: ShadingType.CLEAR, color: "auto", fill: "E7E6E6" } : undefined,
      margins: { top: 40, bottom: 40, left: 80, right: 80 },
      children: String(c).split("\n").map((line) => new Paragraph({ children: rich(line, { size: 20, bold: isHead }) })),
    })),
  });
  body.push(new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: w.map((x) => Math.round((x / 100) * total)),
    rows: [mk(header, true), ...rows.map((r) => mk(r, false))],
  }));
  body.push(new Paragraph({ children: [], spacing: { after: 120 } }));
}
function fig(file, caption, widthPx = 600) {
  figNo++;
  const fp = path.join(SHOTS, file);
  const buf = fs.readFileSync(fp);
  // read JPEG size
  let i = 2, W = 0, H = 0;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) { H = buf.readUInt16BE(i + 5); W = buf.readUInt16BE(i + 7); break; }
    i += 2 + len;
  }
  const w = widthPx, h = Math.round((H / W) * w);
  body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 }, children: [new ImageRun({ type: "jpg", data: buf, transformation: { width: w, height: h } })] }));
  body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [run(`Figure ${figNo} - ${caption}`, { italics: true, size: 22 })] }));
}

// ---------------- Title ----------------
body.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [run("AI-Driven Software Engineering Practice #14", { size: 36, bold: true })], spacing: { after: 120 } }));
p("Team workflow: Git, issue tracking and code review (Lesson #13 practice)", { align: AlignmentType.CENTER, italics: true });
p("Student Name: Mark Yeriskin");
p("Student ID: 24B031748");
p("Class: Thursday, 14:00-17:00");
p("Team: Mark Yeriskin - author of the change (Issues #1, #2, branch, commits, PR #3). Reviewer: **not assigned yet** - I have not found a teammate at the time of writing, so the human review part is still open (see Task 6 and Task 9).");
p("AI tools:");
li("Claude Code (VS Code extension), model Claude Opus 5.5 (claude-opus-5-5) - helped with the code change, tests, the read-only AI review (Task 7) and browser automation of GitHub.");
li("No paid background agent was used; Task 8 is a design only.");
link("GitHub repository (public)", "https://github.com/Mark6374/smart-campus-team-workflow");
link("Pull request", "https://github.com/Mark6374/smart-campus-team-workflow/pull/3");
link("Issues", "https://github.com/Mark6374/smart-campus-team-workflow/issues");
link("Project board (GitHub Projects, public)", "https://github.com/users/Mark6374/projects/1");
link("Live demo of the base app (Bolt, previous practices)", "https://smart-campus-room-av-l91t.bolt.host");
p("The change from PR #3 is not deployed: it is not merged yet, and deployment is not part of this practice.");

table("Summary of references", ["Item", "Value"], [
  ["Repository", "Mark6374/smart-campus-team-workflow (public)"],
  ["Baseline commit (main)", "6e71bc9 - chore: baseline Smart Campus project for Practice #14"],
  ["Issues", "#1 Improve feedback for invalid duration > 120 minutes; #2 Add a regression test for a 121-minute request"],
  ["Feature branch", "fix/duration-feedback"],
  ["Commits on the branch", "452e359, e2f3097, b0eecf8 (final head)"],
  ["Pull request", "#3 fix/duration-feedback -> main, status: Open, no approvals"],
  ["Final state of main", "6e71bc9 (unchanged - nothing merged, see Task 9)"],
], [32, 68]);

// ---------------- Task 1 ----------------
h1("1. Task 1. Create the repository");
p("I copied the final code-based project of Practice #13 (Smart Campus Room Availability Checker, React + TypeScript + Vite, fictional in-memory data) into a new folder without node_modules, dist and the old .git, ran git init and made one baseline commit. Then I created a new public repository on GitHub and pushed main.");
p("README.md was rewritten with requirements, setup commands (npm ci, npm run dev), test commands (npm test, typecheck, lint, build), the six acceptance criteria and the team workflow rules. The existing .gitignore already excluded node_modules, dist and .env; I added .env.*, *.pem, *.key, coverage and *.tsbuildinfo.");
table("Baseline checks on main @ 6e71bc9 (evidence/01-baseline-checks.txt)", ["Check", "Command", "Result"], [
  ["Unit tests", "npm test", "passed, 63 of 63 (5 test files)"],
  ["Type check", "npm run typecheck", "exit 0"],
  ["Lint", "npm run lint", "exit 0 (0 errors, 1 old warning in Timeline.tsx)"],
  ["Build", "npm run build", "exit 0"],
  ["Ignored files", "git check-ignore -v node_modules dist .env .env.local", "all four matched by .gitignore"],
  ["Secrets in repo", "git ls-files | grep -Ei '\\.env|secret|\\.pem|\\.key$'", "no matches"],
], [20, 45, 35]);
fig("01-repo-baseline-main.jpg", "New public repository with the baseline commit 6e71bc9 on main");
fig("01b-terminal-baseline-checks.jpg", "Baseline checks: 63 of 63 tests, typecheck, lint, build and .gitignore check", 560);

// ---------------- Task 2 ----------------
h1("2. Task 2. Create and triage issues");
p("Both issues were created before any code change. Each has the problem, steps to reproduce or what to add, current and expected behaviour and a checklist of acceptance criteria. The scope was kept small: Issue #1 is only the message, Issue #2 is only the test.");
table("Issues", ["ID", "Title", "Owner", "Label", "Status", "Key acceptance criteria"], [
  ["#1", "Improve feedback for invalid duration > 120 minutes", "Mark6374", "enhancement", "Open, In Progress (board)", "message names the requested value, the 120 limit and the range 1-120; reasonCode stays DURATION_TOO_LONG; 120 accepted, 0 -> INVALID_DURATION; booking logic and data not modified; all checks pass"],
  ["#2", "Add a regression test for a 121-minute request", "Mark6374", "tests", "Open, In Progress (board)", "121 -> available=false, DURATION_TOO_LONG; message mentions 121, 120, 'between 1 and 120'; 0 and 120 boundaries; bookings unchanged; only test files change"],
], [6, 22, 11, 11, 14, 36]);
p("Linking: Issue #2 is marked as **blocked by #1** (GitHub relationships) and mentions #1 in the text. Both issues are linked to PR #3 through the closing keywords (Closes #1, Closes #2). For status I created the GitHub Project \"Smart Campus P14 Board\" with Todo / In Progress / Done columns; both issues and the PR are In Progress. The label \"tests\" was created for this practice.");
p("Owner note: the slides ask to assign owners. Both issues are assigned to me because I am the only member so far. The reviewer will be added when a teammate joins.");
fig("02a-issues-list.jpg", "Issue list: #1 (enhancement) and #2 (tests, blocked), both linked to one PR");
fig("02b-issue1-acceptance-criteria.jpg", "Issue #1: current/expected behaviour, acceptance criteria, board status, blocking #2, linked PR");
fig("02c-issue1-timeline-links.jpg", "Issue #1 timeline: mentioned in #2, marked as blocking, linked to PR #3, added to the board");
fig("02d-issue2-blocked-by-1.jpg", "Issue #2 with the 'Blocked by #1' relationship and label tests");
fig("03a-project-list-status.jpg", "Project table view with owner and status of both issues and the PR");
fig("03b-project-board.jpg", "Public project board view (Todo / In Progress / Done)");

// ---------------- Task 3 ----------------
h1("3. Task 3. Branch and implement");
p("I created the branch fix/duration-feedback from main. Only the validation message in src/contract/contract.ts was changed; the rule engine src/availability.ts, the fictional bookings in src/contract/sharedFixture.ts and src/roomData.ts were not touched (git diff --stat on these files is empty, evidence/08-scope-and-history.txt). Nothing was pushed to main.");
table("Before and after of the DURATION_TOO_LONG message", ["", "Message for duration 121"], [
  ["Before (main)", "Duration cannot be longer than 120 minutes."],
  ["After (branch)", "Duration of 121 minutes is too long. The maximum booking is 120 minutes - please choose between 1 and 120 minutes."],
  ["After, very large value (b0eecf8)", "Duration is too long. The maximum booking is 120 minutes - please choose between 1 and 120 minutes."],
], [28, 72]);
table("Commits on fix/duration-feedback", ["Commit", "Message", "Issue", "Files"], [
  ["452e359", "fix(validation): clearer feedback for duration over 120 minutes", "Refs #1", "src/contract/contract.ts"],
  ["e2f3097", "test: regression tests for 121-minute duration feedback", "Closes #2, Refs #1", "src/contract/durationFeedback.test.ts (new)"],
  ["b0eecf8", "fix(validation): do not echo unsafe large durations (after AI review finding S2)", "Refs #1", "contract.ts, durationFeedback.test.ts"],
], [12, 46, 16, 26]);
p("Total diff of the PR: 2 files, 88 additions, 1 deletion.");
fig("04-pr3-commits.jpg", "Three commits of PR #3, each referencing an issue");
fig("06c-pr3-files-changed.jpg", "Files changed in PR #3: only the message branch in contract.ts and the new test file");

// ---------------- Task 4 ----------------
h1("4. Task 4. Add and run tests");
p("Test command: npm test (vitest run). The new file src/contract/durationFeedback.test.ts contains 10 tests that use only the shared fictional fixture (current time 08:00, Lecture Hall A, bookings 09:00-10:00 and 13:00-14:00).");
p("To show that the new test really protects the message, I ran it against the old contract.ts from the baseline commit: **2 tests failed** (the message did not contain \"121 minutes\" / \"180 minutes\"). With the fix all tests pass.");
table("Test runs (evidence/01, 02, 03, 06)", ["Run", "Code", "Tests", "Typecheck / lint / build"], [
  ["Baseline", "main @ 6e71bc9", "63 passed", "exit 0 / 0 / 0 (lint: same 1 old warning)"],
  ["New tests vs old message", "test file on baseline contract.ts", "2 failed, 7 passed (expected red)", "-"],
  ["After fix", "e2f3097", "72 passed", "exit 0 / 0 / 0 (lint: same 1 old warning)"],
  ["After AI-review fix", "b0eecf8 (final)", "73 passed", "exit 0 / 0 / 0 (lint: same 1 old warning)"],
], [24, 28, 26, 22]);
table("Test table with expected and observed results (current time 08:00, Lecture Hall A)", ["Case", "Input", "Expected", "Observed (b0eecf8)", "Result"], [
  ["Duration 0", "10:30, 0 min", "INVALID_DURATION", "INVALID_DURATION", "Pass"],
  ["Duration 120", "10:30, 120 min", "Available", "Available, AVAILABLE (10:30-12:30)", "Pass"],
  ["Duration 121", "10:30, 121 min", "DURATION_TOO_LONG + clear message", "DURATION_TOO_LONG, \"Duration of 121 minutes is too long ... between 1 and 120 minutes.\"", "Pass"],
  ["Real value echoed", "10:30, 180 min", "message contains 180 minutes", "contains \"180 minutes\"", "Pass"],
  ["Very large value", "10:30, 99999999999999999999", "DURATION_TOO_LONG, no wrong number", "\"Duration is too long ...\"", "Pass"],
  ["Overlap", "09:30, 60 min", "OVERLAP", "OVERLAP", "Pass"],
  ["Blocked room", "10:30, 60 min, blocked", "ROOM_BLOCKED", "ROOM_BLOCKED", "Pass"],
  ["Adjacent interval", "10:00, 60 min", "AVAILABLE", "AVAILABLE", "Pass"],
  ["Bookings unchanged", "after all checks", "fixture deep-equal and frozen", "deep-equal, Object.isFrozen = true", "Pass"],
], [16, 18, 22, 32, 12]);
p("No test failed on the final branch. The only failures recorded are the intended red run against the old message.");
fig("04a-terminal-tests-red-on-baseline.jpg", "New regression tests fail on the old message (2 failed) - proof that they catch the old text", 560);
fig("04b-terminal-checks-after-fix.jpg", "Checks on the final branch head b0eecf8: 73 of 73 tests, typecheck, lint, build", 560);
fig("05a-before-121-message.jpg", "UI before (main): 121 minutes -> generic message", 520);
fig("05b-after-121-message.jpg", "UI after (branch): 121 minutes -> message with value, limit and range", 520);
fig("05c-after-120-accepted.jpg", "UI after: 120 minutes is still available (boundary unchanged)", 520);

// ---------------- Task 5 ----------------
h1("5. Task 5. Open a pull request");
p("PR #3 was opened from fix/duration-feedback into main. The description contains: summary, Closes #1 and Closes #2, the problem, a table of changed files and what was not changed, test evidence (commands and the expected/observed table), before/after screenshots of the validation message, risks, and a request for review by a teammate without self-approval. Labels enhancement and tests, assignee Mark6374, added to the project board.");
p("Requesting a reviewer: GitHub only lets you request review from collaborators. Because I do not have a teammate yet, the **Reviewers** field shows \"No reviews\". I did not approve my own PR (GitHub does not allow it anyway).");
fig("06a-pr3-description-no-reviews.jpg", "PR #3: Open, 3 commits into main, Closes #1/#2, Reviewers: No reviews");
fig("06b-pr3-before-after-screens.jpg", "PR #3 description: test table and before/after screenshots");

// ---------------- Task 6 ----------------
h1("6. Task 6. Human code review");
p("**Status: not done yet.** The human review must be done by another student, and I have not found a teammate at the time of writing. I did not invent reviewer comments or an approval. When a teammate joins, the plan is:");
li("add the teammate as a collaborator and request review on PR #3;");
li("the teammate reads the diff and the acceptance criteria of #1 and #2, reruns npm ci / test / typecheck / lint / build;");
li("the teammate leaves at least two substantive comments; I answer and update the branch if needed;");
li("the teammate records Approve, Request changes or Reject with a justification.");
p("Points I expect a reviewer to check (my own self-check, not a substitute for the review):");
table("Self-check against the review checklist (not a human review)", ["Area", "Question for the reviewer", "My evidence"], [
  ["Correctness", "Does the message satisfy AC6 and Issue #1?", "Before/after screenshots, tests for 121 and 180"],
  ["Tests", "Are boundaries 0 / 120 / 121 and the regression covered?", "durationFeedback.test.ts, red-before / green-after"],
  ["Security", "Is user input safely shown? Any secrets?", "Input must match /^-?\\d+$/; React renders text; no secrets in diff"],
  ["Maintainability", "Is the diff small and focused?", "2 files, booking logic untouched"],
  ["Explain feature", "Does the Explain mapping still work?", "It maps the rule-engine text from availability.ts (unchanged); 21 explain tests pass"],
], [18, 40, 42]);

// ---------------- Task 7 ----------------
h1("7. Task 7. Simulated AI-agent review");
p("I asked the AI assistant (Claude Code, Claude Opus 5.5) to review the PR diff in **read-only mode** from three perspectives: security, performance and tests. It could read files and run a throw-away verification test outside the PR; it could not push, approve or merge. Every finding was checked independently before I accepted it. The review was posted as a PR comment, followed by my author response. Full log: evidence/05-ai-review-log.md.");
p("Prompt: \"You are reviewing PR #3 in read-only mode. Do not edit files, push, approve or merge. Review the diff from three perspectives and report each finding as: ID | perspective | file:line | severity | claim | evidence. 1) Security reviewer ... 2) Performance reviewer ... 3) Test reviewer ...\"");
table("AI review findings and verification", ["ID", "Perspective", "File:line", "Severity", "Claim", "Verification", "Status"], [
  ["S1", "Security", "contract.ts:74", "info", "User input in the message -> injection", "input must match /^-?\\d+$/; \"<b>1</b>\" -> INVALID_DURATION; React renders text", "Unsupported"],
  ["S2", "Security / correctness", "contract.ts:74", "low", "Huge values echoed wrongly (Number precision)", "99999999999999999999 -> \"100000000000000000000\", 10^24 -> \"1e+24\"", "Confirmed, fixed in b0eecf8"],
  ["S3", "Security", "whole diff", "info", "No secrets, network or permissions added", "diff and git ls-files reviewed", "Confirmed (no issue)"],
  ["P1", "Performance", "contract.ts:70-75", "info", "Message built only on rejection path, O(1)", "code reading, test time unchanged", "Confirmed (no issue)"],
  ["P2", "Performance / compat", "durationFeedback.test.ts", "low", "structuredClone may be missing", "exists in Node >= 17 (local v24.13.1), README needs 18+", "Unsupported"],
  ["T1", "Tests", "sharedFixture.ts:21", "medium", "T5 checks only reasonCode", "new tests: 2 failed on old message, pass on new", "Confirmed, addressed by PR"],
  ["T2", "Tests", "App.tsx:59", "low", "No UI/component test of the rendered message", "no React Testing Library; screenshots only", "Confirmed (follow-up)"],
  ["T3", "Tests", "durationFeedback.test.ts", "nit", "Hard-coded \"120\" in assertions", "intentional: locks the visible text", "Confirmed (kept)"],
  ["T4", "Tests", "explain/contract.ts:59", "medium", "Message change breaks Explain mapping", "regex maps availability.ts text (unchanged); 21 explain tests pass", "Unsupported"],
  ["T5", "Tests", "durationFeedback.test.ts", "low", "No test for \" 121\" / \"00121\"", "both return DURATION_TOO_LONG, \"121 minutes\"", "Unverified (no defect)"],
], [5, 12, 15, 8, 20, 26, 14]);
p("Result: one confirmed defect (S2) was fixed by the author in b0eecf8 with a new test; three claims (S1, P2, T4) were unsupported and would have caused unnecessary work if accepted without checking. The AI review does not replace the human review.");
fig("07a-pr3-ai-review-comment.jpg", "AI review posted on PR #3 (read-only, three perspectives)");
fig("07b-pr3-author-response.jpg", "Author response: S2 fixed in b0eecf8, checks rerun (73 passed), waiting for human review");

// ---------------- Task 8 ----------------
h1("8. Task 8. Design a background-agent task");
p("A hypothetical task for Issue #2 was written in evidence/07-background-agent-task.md. Main points:");
table("Background-agent task for Issue #2 (design only, not run)", ["Part", "Specification"], [
  ["Goal", "Add a vitest regression test for a 121-minute request (value, limit, range in the message; 0 / 120 boundaries; bookings unchanged)"],
  ["Allowed files", "write: src/contract/durationFeedback.test.ts (new file only); read: src/**, package.json, README.md, AGENTS.md"],
  ["Forbidden files", "src/availability.ts, sharedFixture.ts, roomData.ts, package.json, package-lock.json, .github/**, .env*, config files"],
  ["Allowed commands", "git status/diff/log/checkout -b/add/commit/push (work branch only), npm ci, npm test, typecheck, lint, build"],
  ["Forbidden", "npm install <pkg>, push to main, force push, gh pr merge, deploy/publish, curl/wget to external hosts, any secrets or production access"],
  ["Runtime / sandbox", "isolated container, Node 20, no secrets mounted, network only to npm registry during npm ci, 20-minute limit, max 3 fix iterations"],
  ["Deliverables", "branch agent/issue-2-regression-test, diff, full test/typecheck/lint/build logs with exit codes, red-before run, draft PR with 'Closes #2'"],
  ["Stop conditions", "a forbidden file would need to change; a test outside the new file fails; anything asks for credentials"],
  ["Human approval", "teammate reviews diff, reruns checks locally, leaves comments, approves or requests changes; only then squash-merge"],
  ["Rollback", "git revert of the merge commit through a revert PR with one approval, re-open #2, delete the agent branch; no deploy, so no production rollback"],
], [22, 78]);

// ---------------- Task 9 ----------------
h1("9. Task 9. Resolve and merge safely");
p("The AI review comments were resolved (S2 fixed, others answered) and all checks were rerun on b0eecf8: 73 of 73 tests, typecheck, lint and build pass. The required human approval is missing, so the merge gate is **not** satisfied.");
table("Review decision checklist", ["Gate", "Status", "Evidence"], [
  ["Issue is clear and linked to the PR", "Yes", "Closes #1, Closes #2; Development section of both issues"],
  ["Diff is focused; no secrets or unrelated changes", "Yes", "2 files; availability.ts and fixtures unchanged; no secrets"],
  ["Required tests pass and evidence is visible", "Yes", "73 passed; logs in evidence/; screenshots in PR"],
  ["Reviewer questions are answered", "Only AI review so far", "author response comment on PR #3"],
  ["Human reviewer approves before merge", "**No - no teammate yet**", "Reviewers: No reviews; GitHub shows Merging is blocked"],
  ["Decision", "**NO MERGE**", "PR #3 stays open"],
], [36, 22, 42]);
p("Next steps: find a teammate, add them as a collaborator, request review, answer at least two review comments, merge only after approval, then confirm that #1 and #2 closed automatically and capture the final commit history.");
p(PENDING
  ? "Branch protection: I prepared a ruleset \"protect-main\" for the default branch (require a pull request with 1 approval, dismiss stale approvals, block force pushes, restrict deletions). GitHub asked for the account password to save it (sudo mode), which the AI assistant must not enter, so at the time of writing the ruleset is **not active yet** and has to be confirmed by me. The merge gate was still respected manually."
  : "Branch protection: a ruleset \"protect-main\" is active on the default branch: pull request required with 1 approval, stale approvals dismissed on new commits, force pushes blocked, deletions restricted. So GitHub itself blocks a merge of PR #3 without a human approval.");

if (!PENDING) {
  fig("09a-ruleset-protect-main-active.jpg", "Ruleset protect-main is Active on the default branch");
  fig("09b-ruleset-pr-1-approval.jpg", "Ruleset: pull request required, 1 approval, stale approvals dismissed");
  fig("09c-pr3-merging-blocked.jpg", "PR #3: 'Review required' and 'Merging is blocked' - GitHub enforces the merge gate");
}

// ---------------- Evidence matrix ----------------
h1("10. Evidence matrix");
table("Traceability: issue -> branch -> commit -> pull request -> reviewer -> test result", ["Issue", "Branch", "Commits", "PR", "Reviewer", "Test result", "Merge status"], [
  ["#1", "fix/duration-feedback", "452e359, b0eecf8", "#3", "AI (read-only) done; human: pending", "73/73, typecheck/lint/build pass", "Not merged"],
  ["#2", "fix/duration-feedback", "e2f3097, b0eecf8", "#3", "AI (read-only) done; human: pending", "red before (2 failed) / green after", "Not merged"],
], [8, 18, 16, 6, 20, 20, 12]);
table("Team members and contribution", ["ID", "Name", "Role", "Links"], [
  ["24B031748", "Mark Yeriskin", "Author: repository, Issues #1 and #2, branch, 3 commits, PR #3, AI review log, agent task design", "github.com/Mark6374/smart-campus-team-workflow/pull/3"],
  ["-", "(teammate not found yet)", "Reviewer of PR #3 - pending", "-"],
], [14, 20, 42, 24]);

// ---------------- Problems ----------------
h1("11. Unresolved problems");
li("No human review and no approval yet - the practice needs at least two students. PR #3 stays open (NO MERGE).");
li("There is no CI workflow, so checks are run locally and pasted as evidence; a GitHub Actions workflow with npm test as a required status check would be the next improvement.");
li("T2 from the AI review: no UI test for the rendered message (only screenshots).");

// ---------------- Reflection ----------------
h1("Reflection on collaboration and AI use");
p("Writing the issues first made the change much smaller than it would have been otherwise: the acceptance criteria said exactly which file may change and that booking logic and fictional data must stay the same, and the empty git diff on those files proves it. Linking #2 as blocked by #1 and using closing keywords made the trail issue -> branch -> commit -> PR easy to follow on the board and in the PR.");
p("The AI review was useful but had to be checked. It found one real edge case (very large numbers echoed as 1e+24) that my own tests missed, which I fixed in a separate commit. At the same time three of its claims were wrong (injection risk, missing structuredClone, broken Explain mapping); if I had accepted them blindly I would have changed code that was fine. The red-before / green-after test run was the strongest evidence that the new test actually protects the message.");
p("The biggest gap is the missing human reviewer. The process showed why the merge gate matters: without a second person nobody independently reran the checks or questioned my choices, so I did not merge. The PR will be finished when a teammate reviews it.");

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: 24 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: body }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT, b); console.log("written", OUT, b.length, "tables", tableNo, "figures", figNo); });
