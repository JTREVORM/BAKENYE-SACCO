# UI/UX modernization — progress

Persistent record of the phased UI/UX modernization of BUD-SACCO, required by
[`CLAUDE.md`](../../CLAUDE.md). One entry per phase, appended as phases complete. Nothing in this
file is deleted; corrections are made by adding a dated note, not by rewriting history.

- **Governance:** [`CLAUDE.md`](../../CLAUDE.md)
- **Working branch:** `ccr-9d0a8155-lslpo7`
- **Repository state when governance was established:** `848c98e` (*Merge PR #13: SACCO security
  and reliability remediation*), working tree clean.

---

## Status

| Phase | Objective | Status | Verdict | Commits |
| --- | --- | --- | --- | --- |
| 0 | Establish governance and the progress document | Complete | — | `a5b645b` |
| 1 | System discovery and UI/UX audit | Complete | **CONDITIONAL PASS** | see Phase 1 below |
| 2 | *Not authorized* | Awaiting authorization | — | — |

**No interface change has been made.** Phase 1 produced documentation, evidence and two pieces of
audit tooling. The only edits to existing files are two audit-infrastructure repairs (INF-001,
INF-002), both outside `src/`.

**One MAJOR issue awaits your decision before Phase 2 can begin:** MAJOR-01, sub-shilling amounts
originating in protected loan-instalment arithmetic. See
[`ISSUE-REGISTER.md`](ISSUE-REGISTER.md) and §8 of [`PHASE-01-AUDIT.md`](PHASE-01-AUDIT.md).

---

## Phase 0 — Governance established

**Date:** 2026-11-30

**Objective.** Record the permanent UI/UX modernization governance in the repository's own
instruction document, and create this progress document. No code change, no design change.

**Scope.** Documentation only.

**Inspection performed before writing.** The repository was inspected first, so the governance
document names real paths and real commands:

- Git state: on `ccr-9d0a8155-lslpo7`, clean tree, baseline `848c98e`.
- No pre-existing agent instruction file (`CLAUDE.md`, `AGENTS.md`, `.cursorrules`,
  `.github/copilot-instructions.md`, `.claude/`) — so nothing was overwritten. `CLAUDE.md` was
  created new and explicitly defers to `README.md`, `docs/DESIGN-FIDELITY.md`,
  `docs/RESPONSIVE.md` and `documentation/README.md` on everything they already cover.
- Stack: Next.js 15 App Router, React 18, TypeScript `strict`, Tailwind 3, Supabase. 214 `.tsx`
  and 56 `.ts` files under `src/`. No UI component or animation library.
- Protected surfaces catalogued: 52 migrations under `supabase/migrations/`, `supabase/tests/`,
  seven server-action modules under `src/app/actions/`, the treasury/money/auth/RBAC modules under
  `src/lib/`, `src/middleware.ts`, `next.config.ts`, `vercel.json`, `.github/workflows/ci.yml`.
- Existing verification tooling catalogued: `npm run typecheck` / `lint` / `build`,
  `test:money`, `test:phone`, and the Playwright scripts `responsive-check.mjs`, `ui-shots.mjs`,
  `dashboard-accessibility-check.mjs`, `frontend-layout-check.mjs`, `ui-refinement-check.mjs`,
  `preview-shots.mjs`, `desktop-shots.mjs`.
- Synthetic data assets confirmed: `supabase/seed.sql`, `documentation/source/demo-data.sql`,
  `scripts/reset-data.sql`. Several browser scripts already assert loopback-only hosts; the
  governance forbids removing those assertions.
- `tailwind.config.ts` confirmed as the 1:1 Stitch token port described in
  `docs/DESIGN-FIDELITY.md` — recorded as additive-only, with renames and re-valuations
  classified MAJOR.

**Files added.**

| File | Change |
| --- | --- |
| `CLAUDE.md` | New. Governance rules, repository-specific scope map, protected boundaries, verification commands, branch discipline, phase checklist. |
| `docs/ui-modernization/PROGRESS.md` | New. This document. |

No existing file was modified or deleted.

**Verification.** Documentation-only change: no TypeScript, lint, build, test or browser
verification was run, and none is claimed. `node_modules` is not installed in this session, so no
gate has been executed yet. The first authorized phase must install dependencies and record real
results.

**Evidence.** No screenshots — nothing rendered changed.

**Issues.** None found. No MINOR, MAJOR or CRITICAL issues.

**Open question carried forward.** Governance rule 5 calls for a dedicated modernization branch.
This cloud session is restricted to `ccr-9d0a8155-lslpo7` and may not push elsewhere without
explicit permission, so `CLAUDE.md` records that branch as the working branch. If a differently
named branch (for example `ui-modernization`) is preferred, that needs to be authorized
explicitly.

**Verdict:** PASS — documentation scope only, no mandatory check applicable.

**Next:** stopped, awaiting explicit authorization of Phase 1 and its scope.

---

## Phase log template

Copy this block for each authorized phase; fill every field, and leave a field as
"not performed — <reason>" rather than inferring a result.

```
## Phase N — <name>

**Date:**
**Authorized scope:** <as stated by the approver>
**Baseline commit:** <SHA before the first edit>

**1. Phase objective**
**2. Skills actually loaded and used** — name and what was read; omit if none were loaded.
**3. Work completed**
**4. Files modified** — full list with a one-line reason each.
**5. Before-and-after evidence** — screenshot paths; "not captured — <reason>" if absent.
**6. Verification performed** — what was actually run, and against what stack.
**7. Test results** — typecheck / lint / build / unit suites / browser scripts, with real output.
**8. MINOR issues discovered and fixed** — and the re-verification after each fix.
**9. Outstanding MAJOR and CRITICAL issues** — impact, root cause, proposed options, approval asked.
**10. Remaining limitations and blockers**
**11. Git branch and commits** — branch, SHAs, diffstat against baseline.
**12. Verdict** — PASS / CONDITIONAL PASS / FAIL / BLOCKED, with the reason.
```

---

## Phase 1 — System discovery and UI/UX audit

**Date:** 2026-11-30 · **Branch:** `ui-modernization` · **Baseline:** `a5b645b`
**Full report:** [`PHASE-01-AUDIT.md`](PHASE-01-AUDIT.md) ·
**Issues:** [`ISSUE-REGISTER.md`](ISSUE-REGISTER.md) ·
**Routes:** [`ROUTE-INVENTORY.md`](ROUTE-INVENTORY.md)

**1. Objective.** Discover the system, establish a measured baseline, audit every accessible
interface at three widths, and register every defect — without redesigning anything.

**2. Skills actually loaded and used.** `impeccable:impeccable` only — its `audit`, `critique`,
`operate` and `critique-rubric` references were read and followed, and its bundled detector was
run over source and over rendered pages. Two of the three skills named in the phase brief,
`/mattpocock-skills:ask-matt` and `/mattpocock-skills:setup-matt-pocock-skills`, **are not
installed**; the enabled-skill list was queried to confirm it. `mattpocock-skills:diagnosing-bugs`
is installed but was not needed — no runtime bug was diagnosed.

**3. Work completed.**
- Built an isolated stack from the repository's own test-stack: PostgreSQL 16, PostgREST 12.2.3,
  the Supabase-compatible gateway, all 52 migrations, the committed synthetic seed.
- Provisioned 9 synthetic logins, one per role.
- Ran every existing static and unit check, plus the repository's own responsive audit.
- Swept 76 routes × 3 viewports in a real browser: 228 rendered captures, each probed in-page.
- Drove a role × route access matrix by real sign-in.
- Ran the Impeccable `critique` as two isolated subagents (dual-agent, no degraded banner) and the
  detector over 240 source files and 10 authenticated rendered scans.
- Reconciled the two assessments where they disagreed, and corrected both where the evidence did.

**4. Files modified.**

| File | Change |
| --- | --- |
| `scripts/responsive-check.mjs` | **+5 lines.** `CHROMIUM_PATH` override (INF-001). No behaviour change otherwise |
| `.gitignore` | **+4 lines.** Negation so the evidence directory survives (INF-002) |
| `scripts/ui-audit-capture.mjs` | **New.** The audit harness |
| `scripts/ui-audit-inventory.mjs` | **New.** Route-inventory generator |
| `docs/ui-modernization/*.md` | **New.** Audit, register, inventory |
| `docs/ui-modernization/screenshots/before/` | **New.** 228 PNGs + 2 JSON evidence files |

**No file under `src/` was touched.** No migration, RPC, RLS policy, server action, auth path or
configuration was touched.

**5. Before-and-after evidence.** This is an audit phase, so there is no "after" to compare
against; the captures are the "before" that later phases will be measured against. The one
genuine before/after pair is the icon-font failure demonstration at
`screenshots/before/evidence/member-dashboard-390-iconfont-{ok,blocked}.png`.

**6. Verification performed.** A separate pass re-derived the headline numbers rather than trusting
them:
- Contrast recomputed from the committed tokens and matched against the detector's rendered
  measurements — two independent methods agreeing to two decimal places.
- The two highest-count sweep metrics triaged for artefacts before being reported: text clipping
  fell from 2,862 to ≈0 (icon-span sizing and `sr-only` labels), tap targets under 24px from 185 to
  60 (inline links are exempt).
- Four suspected CRITICAL issues investigated and all four disproved: the money field's missing
  validation (the server's zod schema rejects both out-of-range values), an apparently weaker
  authorization guard (a deliberate `canAny`), six unguarded `/dev` routes (double-gated; verified
  307 on a production build), and **106 apparent authorization disagreements** which were an error
  in the first cross-check — it ignored `is_core` permissions, which `has_permission()` grants to
  every role of a scope without a `role_permissions` row.
- The corrected cross-check: **567 of 568 role × route pairs agree** with the source guards and the
  database rule. The single exception (UI-031) fails *closed*.
- The access matrix's own corruption detected, the harness hardened, and the affected roles purged
  and re-run clean.
- Claims relayed from the design review were re-checked in source or reproduced before being
  repeated — including the icon-font failure mode, the install sheet covering the member dashboard,
  and the 5,860px inner-pane scroll height, each independently reproduced.

**7. Test results.** typecheck PASS · lint PASS · build PASS · `test:money` 23/23 · `test:phone`
36/36 · clean-install + 52 migrations + seed PASS · `responsive-check` **45/45** · 0 console errors
across 228 rendered pages. **No pre-existing failures.** The SQL and REST-security suites were not
run (they need the CI service topology and exercise the protected database layer) — recorded as
not attempted, not as passes.

**8. Minor issues discovered and fixed.** Only audit infrastructure, which is the authorized scope:
- **INF-001** `scripts/responsive-check.mjs` could not run in a container — it was the only browser
  script in `scripts/` without a `CHROMIUM_PATH` override. Fixed; it now reports 45/45, superseding
  the stale 39/45 in `docs/RESPONSIVE.md`.
- **INF-002** `.gitignore`'s bare `screenshots/` matched at any depth and would have discarded this
  phase's entire evidence directory. Fixed with a negation, following the precedent three lines
  above it.

Every interface defect found was **registered, not fixed**, per the phase's scope restriction.

**9. Outstanding issues requiring approval.**
- **MAJOR-01** — sub-shilling amounts. Established by query that all 14 fractional transactions are
  computed loan instalments and no user-entered amount is fractional, so the origin is instalment
  arithmetic in the protected database layer. Three options are set out in the audit; the
  recommended one is a business-logic change and needs its own approval and test evidence.
- **0 CRITICAL.** Three candidates were investigated and disproved: the money field's missing
  validation (the server rejects both out-of-range values), an apparently weaker authorization
  guard on `/staff/finance/new/collection` (a deliberate `canAny`), and six unguarded `/dev` routes
  (double-gated; verified returning 307 on a production build).

**10. Remaining limitations and blockers.**
- The `/dev/preview/*` fixture routes yielded **no rendered evidence** — they 404 under
  `NODE_ENV=production` and the audited instance is a production build. Starting a `next dev`
  server would have shared `.next/` with it. Their empty scans are recorded as invalid, not clean.
- No human-visible browser, so Impeccable's overlay step was skipped rather than simulated.
- Screenshots are 54 MB for 228 captures. All are committed as evidence; if the repository should
  not carry that, say so and a representative subset can replace them with the measurements kept.
- Dynamic routes were exercised at one representative id each, not across the id space.
- **225 of the 228 screenshots are viewport-height, not full-page**, because both shells scroll an
  inner pane rather than the document (UI-030). The in-page measurements are unaffected — they walk
  the whole DOM regardless of scroll.
- `viewer`, `admin` and `manager` rows in the access matrix were re-run after the first attempt was
  found corrupt. The final matrix holds all 10 subjects, 796 observations, zero navigation errors.

**11. Git.** Branch `ui-modernization`, cut from `a5b645b` with a clean tree; nothing was lost. Not
merged to `main`, not deployed, no pull request opened.

**12. Verdict: CONDITIONAL PASS.** Every mandatory check passed and the audit produced the evidence
it was asked for. Conditional on your decision on **MAJOR-01**, which is a protected-layer question
this phase is not authorized to answer.

**Next:** stopped. Awaiting explicit authorization of Phase 2 and its scope.
