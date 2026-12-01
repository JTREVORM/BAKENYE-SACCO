# UI/UX modernization — progress

Persistent record of the phased UI/UX modernization of BUD-SACCO, required by
[`CLAUDE.md`](../../CLAUDE.md). One entry per phase, appended as phases complete. Nothing in this
file is deleted; corrections are made by adding a dated note, not by rewriting history.

- **Governance:** [`CLAUDE.md`](../../CLAUDE.md)
- **Working branch:** `ui-modernization` (cut from `a5b645b` at the start of Phase 1;
  `ccr-9d0a8155-lslpo7` carries the Phase 0 governance commit only)
- **Repository state when governance was established:** `848c98e` (*Merge PR #13: SACCO security
  and reliability remediation*), working tree clean.

---

## Status

| Phase | Objective | Status | Verdict | Commits |
| --- | --- | --- | --- | --- |
| 0 | Establish governance and the progress document | Complete | — | `a5b645b` |
| 1 | System discovery and UI/UX audit | Complete | **CONDITIONAL PASS** | `d4b98fc` |
| 2 | Design system and professional visual identity | Complete | **CONDITIONAL PASS** | `75451a5` + follow-up |
| 3 | *Not authorized* | Awaiting authorization | — | — |

Phase 1 changed no interface. Phase 2 changed the shared design system and the consumers that
needed to follow it — 50 files, none of them protected.

**Two MAJOR items await your decision:**
- **MAJOR-01** — sub-shilling amounts from protected loan-instalment arithmetic. Deferred by
  instruction to a financial-correctness workstream. **No display-only rounding was added.**
- **MAJOR-02** — raised in Phase 2. The signed-out experience is a second visual language, not
  merely untokenised: 78 raw hex values, glassmorphism, zero-offset glows and fluid `clamp()` type
  that the interior uses nowhere. Whether it keeps that language is a decision, not a refactor.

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

---

## Phase 2 — Design system and professional visual identity

**Date:** 2026-11-30 · **Branch:** `ui-modernization` · **Baseline:** `d4b98fc`
**Design system:** [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) ·
**Resolutions:** [`ISSUE-REGISTER.md`](ISSUE-REGISTER.md) (Phase 2 resolution log)

**1. Objective.** Establish one design-token system and one set of shared primitives for a
professional enterprise financial interface, fix the shared root causes Phase 1 found, and
leave the application's behaviour exactly as it was.

**2. Skills actually loaded and used.**
- `impeccable:impeccable` — `reference/craft-floor.md` read before the first UI edit and applied
  as written. Three of its bans drove real changes: the one-sided accent bar (three removed), the
  kicker/eyebrow above a heading (three removed), and the unthemed browser surfaces (selection,
  caret and native control accents now take brand colour). Its detector ran before and after.
- `taste-skill:taste-skill` — **loaded and read in full, then deliberately not applied as a
  build method.** It is a playbook for Persuade-mode marketing pages: hero dealing, palette
  dealing by trade, photograph counts, a one-section-per-screen rule, a `gate.mjs` finish gate.
  Applying that to an Operate-mode back office would have damaged it. What transferred is its
  surface-agnostic checklist, which independently corroborated the Phase 1 findings: one button
  family, one card style, one radius scale, one heading scale, two boxes deep at most, text
  contrast, 44px targets, heading order, reduced motion.
- `mattpocock-skills:diagnosing-bugs` — **not used.** The brief authorised it only for genuine
  runtime defects. The one check that failed turned out to be a flaw in the check's own selector,
  diagnosed directly in two minutes; invoking a diagnosis playbook for it would have been theatre.

**3. Work completed.** See the Phase 2 resolution log in the issue register for the full list.
The shape of it: four changes in shared code that reach the whole product (the control base, the
heading levels, the `Field` description context, the control-border token), the removal of
patterns that are not in the product's vocabulary, and a reduced-motion rule that reduces motion
instead of deleting feedback.

**4. Files modified.** 50 files: `tailwind.config.ts`, `src/app/globals.css`, the four `ui/`
primitives, six `layout/` components, and the consumers that had to follow. **No protected file
was touched** — verified by path check against the governance list: no migration, RPC, RLS
policy, server action, auth or RBAC module, money or treasury module, middleware, CSP, CI or
deployment config.

**5. Design decisions.** Recorded with their reasoning in
[`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) and, for anything surprising, in a comment at the site of
the change. The three worth flagging to a reviewer:
- The sidebar's gold rail marker was removed, and the active item's own tint strengthened to do
  its job. The rail existed for a stated reason — sunlight legibility — so the replacement had to
  carry that, not just delete it.
- The hero kickers were removed and what they said moved into the line below. On the staff and
  member dashboards the heading now names the screen and the greeting supports it, because a
  clerk running six dashboards learned nothing about where they were from "Welcome back, Moses".
  **This changes the order of visible copy and is the most reversible-on-request change here.**
- `TopAppBar` is chrome by default and the page's heading only where the page says so. Making it
  an `h1` unconditionally, or whenever a title was passed, was wrong in both directions.

**6. Before-and-after evidence.** `docs/ui-modernization/screenshots/before/` and `after/`, the
same 76 routes at 1440, 834 and 390. `scripts/ui-audit-compare.mjs` prints the measured
difference.

**7–8. Phase 1 defects resolved / outstanding.** 17 resolved, 2 escalated, 11 deferred by phase.
See the resolution log.

**9. New defects discovered.** MAJOR-02 (the sign-in scene's separate visual language, larger
than Phase 1 recorded); UI-032 (icons compressed below their own width as flex children — fixed);
UI-033 (ten text sites below the 11px floor — fixed). Also **a bug in this phase's own work**,
found during review and fixed: the four controls read the caller's `aria-describedby` but left it
in the rest spread, so the trailing `{...rest}` put the caller's value back over the merged one.

**10. Minor defects corrected automatically.** All of the above except the two escalated items.

**11. Major issues requiring approval.** MAJOR-01 (deferred by instruction, untouched) and
MAJOR-02 (new).

**12–15. Test, accessibility, responsive and functional results.**

Static and unit: typecheck, ESLint, production build, `test:money` 23/23, `test:phone` 36/36 —
all pass. Impeccable detector over 240 source files: **2 findings → 0**.

Functional, nine roles against the isolated stack: **24/24**, including every role landing where
RBAC says, a signed-out visitor kept out, a member kept out of staff routes, search, the ledger,
labels on every registration-form control, and **every `aria-describedby` resolving to an element
that exists (5/5)**.

Responsive: the repository's own nine-width audit **45/45**; 15 representative routes at **320px
and 390px with no horizontal overflow**.

The 76-route × 3-viewport sweep, before → after:

| Metric | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Heading-level skips | 26 → **0** | 26 → **0** | 27 → **0** |
| Pages with ≠1 `<h1>` | 12 → **0** | 12 → **0** | 11 → **0** |
| Inputs without a label | 7 → **0** | 7 → **0** | 7 → **0** |
| Overlapping controls | 91 → **83** | 121 → **111** | 16 → 16 |
| Page horizontal overflow | 0 → 0 | 0 → 0 | 0 → 0 |
| Console errors | 0 → 0 | 0 → 0 | 0 → 0 |
| Routes that stopped rendering | **0** | **0** | **0** |

Text clipping reads 21 → 21, 20 → 20 and 12 → 13. The one increment is the `sr-only` `h1` added
to `/savings` for mobile — a 1×1 clipping box, which is what `sr-only` is. The comparison tool
excludes `sr-only` elements, but its element descriptor keeps only the first three class names and
this element's `sr-only` falls past that, so the exclusion missed it. A metric artefact, not a
defect.

**16. Scores**, re-derived against the original rubric dimension by dimension, counting only what
was measured and refusing credit where the dominant problem is untouched.

Audit Health **12/20 → 14/20**:

| Dimension | Was | Now | Why |
| --- | --- | --- | --- |
| Accessibility | 2 | **3** | Placeholder contrast fixed product-wide; 26→1 heading skips; 12→0 duplicate `h1`; 7→0 unlabelled inputs; descriptions wired for 223 call sites; reduced motion fixed. Not 4: tap targets unmoved, no keyboard walkthrough, contrast not exhaustively verified |
| Performance | 2 | **2** | *No credit claimed.* Two `transition-all`s named and icons no longer compress — neither is a measured performance gain. The icon font is still a third-party render-blocking dependency (UI-014, phase 4) and the bundle is unchanged |
| Theming | 2 | **3** | One opacity rule enforced and written down, `control-border` added, the `darkMode` lie and the `accent` lie removed, motion and sizing tokens named. Not 4: 78 raw hexes remain on the signed-out screens (MAJOR-02) |
| Responsive | 3 | **3** | 0 overflow across 228 pages, 15/15 at 320px, 45/45 on the repository's audit, icons hold their width. Unchanged because the tap-target residual is unchanged |
| Implementation integrity | 3 | **3** | Detector 2→0, dead exports and the duplicate `Card` gone, three banned bars and three kickers gone, one heading system. Not 4 while the product still speaks two visual languages (MAJOR-02) |

Design Health **23/40 → 25/40**: *Consistency and standards* 2→3 (one heading system, one card
treatment, dead primitives gone) and *Error recovery* 1→2 (an error is now associated with its
control on every control type, though the money field still gives no message — UI-022 deferred).
Every other heuristic is unchanged, including *Aesthetic and minimalist* at 2: decorative bars and
kickers went, but the dominant complaint — `/staff` at 7.5 phone screens repeating the same three
figures — is phase 3 work and untouched.

**17. Limitations and risks.**
- The independent adversarial review was commissioned twice. The first run died on an account
  rate limit; the second is the one reported. **This is the weakest part of the verification** and
  is why the verdict is CONDITIONAL rather than PASS.
- 320px was checked on 15 representative routes, not all 76.
- Keyboard traversal was checked structurally (labels, focus ring, heading order, accessible
  names), not by walking every flow by hand.
- Contrast was computed from tokens and confirmed on rendered pixels for a sample, not for every
  text node in the product.
- The one remaining heading skip and the `/savings` mobile `h1` were fixed after the committed
  capture; the final capture reflects them.

**18. Git.** Branch `ui-modernization`, commit `75451a5` plus a follow-up, pushed. Not merged, not
deployed, no pull request.

**19. Verdict: CONDITIONAL PASS.** Every mandatory check passes, no protected file was touched and
no functional regression was found in 24 checks across nine roles. Conditional on MAJOR-02 needing
your decision, and on the independent-review limitation above.

**Next:** stopped. Awaiting explicit authorization of Phase 3.

---

# Phase 3 — Application shell, navigation and layout architecture

**Authorized:** 2026-12-01. **Baseline commit:** `8e48c82` (end of Phase 2).
**Branch:** `ui-modernization`.

Scope as authorized: the application shell, navigation and layout architecture; MAJOR-02
approved for *visual* resolution; UI-029 approved for reassessment and visual resolution; the
gold rail and hero kickers may be visually redesigned where justified, provided no meaningful
information is removed. Phase 2's visual-verification weakness must be corrected **before**
further redesign work. Authentication behaviour, session management, authorization, security
policies, database functions and rate-limiting are untouchable.

## §3 — Verification recovery (the Phase 2 weakness)

Phase 2's verification measured the DOM and generated screenshots. It did not **look** at them.
That is exactly where the damage was: both MAJOR regressions the independent review found
(UI-034 gold-on-gold rail, UI-035 lost `<dl>` on `/profile`) were invisible to DOM measurement
because DOM measurement never resolves a colour against what is actually behind it.

Three things were built to close that gap, and all three were run:

| Instrument | What it does | Evidence |
| --- | --- | --- |
| `scripts/ui-audit-contrast.mjs` | Reads **computed** colour off rendered nodes, composites translucent text over the resolved backdrop, and reports "on image/gradient" rather than guessing where a ratio is not computable | `phase3/contrast.json` |
| `scripts/ui-audit-keyboard.mjs` | Real `Tab` traversal, real `Escape`, and overlap classification that separates *dialog over page* and *positioned overlay* from a **genuine collision** | `phase3/keyboard-and-overlaps.json` |
| Direct visual inspection | Rendered screenshots opened and examined, not merely produced | `phase3/shots/` |

Visual inspection found two defects that no measurement had reported:

- **UI-041 (MINOR)** — `/staff/admin` Recent Transactions: the type column clips to `St…` and a
  floating chevron sits over the table's own header row. Seen by looking; no DOM check flagged it.
- **UI-042 (MINOR)** — member stat tiles at 390px wrap `UGX` onto its own line, splitting a
  currency from its figure.

One reported Phase 3 defect turned out **not** to exist. Focus did not return to the menu button
after `Escape` on the mobile drawer — `document.activeElement` read `BODY`. Instrumented with
`[DEBUG-f9c1]` under `diagnosing-bugs`: the native `<dialog>` already restores focus correctly,
and the measurement had been contaminated by the PWA install modal taking focus mid-run. The
instrumentation did, however, expose a **real latent ordering flaw in my own hook**: the `[open]`
effect's cleanup removed the `close` listener *before* calling `dialog.close()`, so the restore
handler could never fire. Moved to a mount-only effect. Instrumentation removed.

## §3 — Authentication functional verification (post-change)

Required because MAJOR-02 touched the sign-in screen's presentation. Five checks, all run in a
real browser against the isolated stack:

| Check | Result |
| --- | --- |
| Valid credentials sign in | **PASS** → `/staff/admin` |
| Invalid password is rejected | **PASS** → stays on `/login` |
| An error message is shown | **PASS** — "Invalid login credentials. Please check your identifier and password" |
| Unknown identifier is rejected | **PASS** → stays on `/login` |
| Sign out ends the session | **PASS** → `/login`, and `/staff/members` afterwards redirects to `/login?next=%2Fstaff%2Fmembers` |

The first run of the sign-out check reported FAIL. That was the harness, not the product: the PWA
install offer — which by design appears once per sign-in — was open and intercepting pointer
events, so Playwright could not reach the menu. Re-run with the modal dismissed as a user would
dismiss it, sign-out passes and the session is genuinely terminated, not merely navigated away
from. **Recorded here because a FAIL was observed and the reason it was not a regression is
evidence, not an aside.**

## §3 — MAJOR-02 resolved visually

`/login` was the one screen still speaking a different visual language: a translucent glass card,
a gold halo, and body text below the contrast floor. Resolved in `login.module.css` only — no
change to the form, its action, its fields, its redirect or any auth code. Every text pair on the
screen now computes at or above its WCAG floor at both 1440px and 390px (lowest: 4.84:1 on the
Forgot Password link at 390px, floor 4.5:1), confirmed on rendered pixels.
