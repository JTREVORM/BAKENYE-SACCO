# CLAUDE.md — BUD-SACCO project instructions

This file holds standing instructions for AI agents working in this repository.

**It does not replace the existing project documentation.** The following remain in force and
must be read before changing anything they cover:

| Document | Covers |
| --- | --- |
| [`README.md`](README.md) | Stack, numbering, money correctness, savings rules, permissions, mobile, layout, testing, known limits |
| [`docs/DESIGN-FIDELITY.md`](docs/DESIGN-FIDELITY.md) | The Stitch export as visual source of truth; what was carried over verbatim and what deliberately diverged |
| [`docs/RESPONSIVE.md`](docs/RESPONSIVE.md) | The nine-width responsive audit, its method and its exceptions (partly superseded — see its own notice) |
| [`documentation/README.md`](documentation/README.md) | The manuals, screenshot inventory and the documentation build pipeline |
| [`docs/remediation/`](docs/remediation/), [`documentation/reports/`](documentation/reports/) | Prior remediation and verification records |

Where this file and an older document disagree **about UI/UX modernization process**, this file
wins. Where they disagree about anything else — business rules, money, numbering, permissions —
the older document wins and the disagreement must be raised, not resolved unilaterally.

---

# PERMANENT UI/UX MODERNIZATION GOVERNANCE

We are undertaking a controlled, phased UI/UX modernization of an existing functional software
system. These rules are permanent and apply throughout every modernization phase.

## Mandatory rules

1. **Work on only the explicitly authorized phase.**
2. **Never automatically proceed to the next phase.**
3. **Discover and load the actual installed skills relevant to each phase.** Read their
   instructions and supporting references. Do not work from assumptions about what a skill
   contains, and do not name a skill in a report unless it was actually loaded and read.
4. **Inspect the existing implementation before making changes.**
5. **Use a dedicated modernization branch and preserve existing uncommitted work.**
6. **Maintain a persistent progress document** at
   [`docs/ui-modernization/PROGRESS.md`](docs/ui-modernization/PROGRESS.md).

## Protected system boundaries

Do not modify without explicit approval:

- Business logic and financial calculations.
- Database schemas, migrations and production data.
- Supabase RPCs and RLS policies.
- Authentication and authorization.
- User roles and permissions.
- API contracts.
- Transaction posting and reversal logic.
- Accounting and reporting calculations.
- Audit trails and security mechanisms.
- Existing functional requirements.
- Production deployment configurations.

Never use real customer data for visual testing. Use realistic synthetic demo data in an
isolated environment.

## Mandatory end-of-phase verification

After completing each phase, perform a **separate, thorough verification pass**. Do not assume
that your implementation is correct.

Review:

- Every changed file.
- Git diff against the phase baseline.
- Actual rendered interfaces.
- Functional behavior.
- Responsive behavior.
- Accessibility implications.
- TypeScript, lint, build and relevant automated tests.
- Existing functionality and possible regressions.
- Compliance with the authorized phase scope.

Capture before-and-after screenshots where applicable.

## Issue classification

**MINOR** — localized, low-risk problems: spacing inconsistencies, alignment, typography,
styling errors, minor responsive defects, incorrect design tokens, presentation issues.
→ Automatically fix minor issues within the authorized scope and repeat verification.

**MAJOR** — problems requiring architectural changes, significant workflow changes, new major
dependencies, database changes, security changes, breaking API changes, substantial redesign
outside the approved scope, or potentially dangerous modifications.
→ Document, explain impact, identify root cause, propose solutions, and **request approval
before implementing**.

**CRITICAL** — data integrity risks, financial inaccuracies, security vulnerabilities,
authorization bypasses, destructive operations, serious functional regressions.
→ **Immediately stop affected work**, prevent further damage, document the problem, request
approval.

**Never disguise major or critical issues as minor issues.**

## Mandatory phase handover

At the end of every phase, provide:

1. Phase objective.
2. Skills actually loaded and used.
3. Work completed.
4. Files modified.
5. Before-and-after evidence.
6. Verification performed.
7. Test results.
8. Minor issues discovered and fixed.
9. Outstanding major and critical issues requiring approval.
10. Remaining limitations and blockers.
11. Git branch and commit information.
12. Final verdict: **PASS**, **CONDITIONAL PASS**, **FAIL** or **BLOCKED**.

A **PASS** requires all mandatory checks to pass and no unresolved in-scope major or critical
issues.

**Never weaken, remove or skip tests to obtain a passing result.**

**Do not claim that browser testing, screenshots or automated checks were performed unless they
were actually performed.** If a check could not run, say so and say why; record it as a blocker,
not as a pass.

Update the progress document, preserve all evidence, and **stop after the phase report. Wait for
explicit approval before beginning the next phase.**

**Do not merge into `main` or deploy to production without explicit approval.**

---

# How these rules apply to this repository

This section maps the governance above onto the actual code, commands and assets in BUD-SACCO. It
is guidance for carrying out the rules, not a relaxation of them.

## Stack

Next.js 15 App Router · React 18 · TypeScript (`strict`) · Tailwind 3 · Supabase (Postgres +
Auth + RLS). No UI component library; no animation library. Adding either is a **MAJOR** change
requiring approval.

## In scope for UI/UX modernization (presentation layer)

- `src/app/**` — `page.tsx`, `layout.tsx`, and co-located presentational components, for markup,
  classes and layout only.
- `src/components/**` — the component library (`ui/`, `layout/`, `brand/`, and the feature
  folders).
- `tailwind.config.ts` — **additive only**. It is a 1:1 port of the Stitch export's token block
  (see `docs/DESIGN-FIDELITY.md`); classes copied out of the export must keep compiling to the
  same CSS. Adding a token is in scope. Renaming, re-valuing or removing an existing token is
  **MAJOR**.
- `src/lib/format.ts`, `src/lib/icons.ts`, `src/lib/clsx.ts`, `src/lib/brand*.ts`,
  `src/lib/sacco-brand.ts` — presentation helpers. Note that `format.ts` renders money; changing
  how a figure is *computed* is out of scope, changing how it is *displayed* is in scope but must
  be verified against `scripts/money.test.mjs`.

## Out of scope — protected (approval required)

| Boundary | Where it lives |
| --- | --- |
| Database schema, migrations, RPCs, RLS | `supabase/migrations/**` (52 migrations), `supabase/tests/**`, `supabase/seed.sql` |
| Server actions / write paths | `src/app/actions/**` (`financial.ts`, `treasury.ts`, `members.ts`, `fees.ts`, `loan-products.ts`, `roles.ts`, `settings.ts`) |
| Transaction posting, reversal, accounting | `src/lib/treasury*.ts`, `src/lib/money.ts`, `src/lib/accounts.ts`, `src/lib/expenses.ts`, `src/lib/fees.ts`, `src/lib/savings.ts`, `src/lib/loan-query.ts`, `src/lib/txn-query.ts` |
| Authentication, sessions, authorization | `src/lib/auth.ts`, `src/lib/rbac.ts`, `src/lib/supabase/**`, `src/lib/session-timeout.ts`, `src/lib/recovery.ts`, `src/middleware.ts`, `src/app/auth/**`, `src/app/(auth)/**` server logic |
| Roles and permissions | `src/lib/rbac.ts`, `src/lib/access-queries.ts`, `src/types/access.ts`, `src/app/(staff)/staff/users/**` logic |
| Queries and data contracts | `src/lib/queries.ts`, `src/types/db.ts`, `src/types/treasury.ts` |
| Security headers / CSP | `src/lib/csp.ts`, `next.config.ts` |
| Deployment | `vercel.json`, `.github/workflows/ci.yml` |
| Numbering rules | `scripts/numbering-check.mjs` and the migrations it guards |

Changing the *markup* of a protected screen is in scope. Changing what it *submits, computes,
authorizes or records* is not.

A UI change that requires a schema, RPC, RLS, action-signature or auth change is **MAJOR** —
document it and ask. Do not quietly route around a protected boundary by reimplementing its
logic in a component.

## Mandatory verification commands

Static gates (must all pass; mirrors the `static` job in `.github/workflows/ci.yml`):

```bash
npm ci
npm run typecheck      # tsc --noEmit
npm run lint           # eslint .
npm run build          # next build
```

Unit suites touching presentation of money and phone numbers:

```bash
npm run test:money     # node --test scripts/money.test.mjs
npm run test:phone     # node --test scripts/phone.test.mjs
```

Browser verification — these require a running app, and most require a local Supabase/Postgres
stack. Start the app first (`npm run build && npm start`, or `npm run dev`):

| Script | Purpose |
| --- | --- |
| `node scripts/responsive-check.mjs [baseUrl]` | The nine-width audit: horizontal overflow, clipped text, 44px tap targets, broken images, overlapping controls. Writes `screenshots/` and `screenshots/report.json`. |
| `node scripts/ui-shots.mjs [baseUrl] [tag]` | Screenshots every major route at desktop/tablet/mobile into `screenshots/ui/<width>/`. Signs in with `STAFF_EMAIL` / `STAFF_PASSWORD`. |
| `node scripts/dashboard-accessibility-check.mjs [baseUrl]` | Fixture-based keyboard, menu, branding and state regression. Does not authenticate or post money. |
| `node scripts/frontend-layout-check.mjs [baseUrl]` | Read-only layout checks against the disposable local stack. Loopback-only by assertion. |
| `node scripts/ui-refinement-check.mjs`, `scripts/preview-shots.mjs`, `scripts/desktop-shots.mjs` | Further visual passes used by earlier phases. |

Chromium is preinstalled in the cloud session; set `CHROMIUM_PATH=/opt/pw-browsers/chromium` if a
script needs an explicit binary, and pass `--no-sandbox`.

**Playwright scripts are the only acceptable evidence for a claim about rendered output.** If no
stack is available in the session, the correct report is "browser verification not performed —
blocked on X", never an inferred pass.

## Synthetic demo data only

Visual and browser testing uses the repository's own synthetic seed, against a disposable local
database:

- `supabase/seed.sql` — the committed demo seed. It calls the same `SECURITY DEFINER` functions
  the app does, so the data is indistinguishable from data entered through the UI.
- `documentation/source/demo-data.sql` — the documentation environment's adaptation of it.
- `scripts/reset-data.sql` — resets a development database.

Never point a visual check at a production or staging project, and never at a database holding
real member records. Several scripts assert loopback-only hosts; do not remove those assertions.
`npm run db:reset` and `npm run db:push` are destructive against whatever `DATABASE_URL` names —
confirm the target before running either.

## Branch and commit discipline

- This session's assigned branch is **`ccr-9d0a8155-lslpo7`**. Modernization work is committed
  here. Pushing to any other branch, and opening any pull request, requires explicit approval.
- Check `git status` before starting a phase. Preserve uncommitted work — never `checkout --`,
  `reset --hard`, `stash drop` or `clean` over someone else's changes.
- Record the phase baseline commit SHA in `PROGRESS.md` before the first edit, so the end-of-phase
  diff is against a fixed point.
- Do not merge into `main`. Do not deploy.

## Phase workflow checklist

1. Confirm in writing which phase is authorized, and its scope.
2. `git status` — preserve uncommitted work. Record the baseline SHA in `PROGRESS.md`.
3. Discover installed skills for the phase (list them, load them, read their references).
4. Inspect the existing implementation of every screen or component in scope.
5. Implement, staying inside scope and inside the protected boundaries.
6. Run the separate verification pass: static gates, unit suites, browser checks, diff review,
   screenshots.
7. Classify every issue found as MINOR / MAJOR / CRITICAL. Fix MINOR; stop and ask on
   MAJOR / CRITICAL.
8. Update `docs/ui-modernization/PROGRESS.md` with evidence.
9. Produce the twelve-point handover report with an explicit verdict.
10. **Stop.** Wait for approval before the next phase.
