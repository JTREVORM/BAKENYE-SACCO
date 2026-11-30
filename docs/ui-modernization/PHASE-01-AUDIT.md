# Phase 1 — System discovery and UI/UX audit

**Phase objective:** discover the system, establish a measured baseline, audit every accessible
interface, and register what is wrong — without changing the interface.

**Date:** 2026-11-30 · **Branch:** `ui-modernization` · **Baseline commit:** `a5b645b`
**Governance:** [`CLAUDE.md`](../../CLAUDE.md) · **Issues:** [`ISSUE-REGISTER.md`](ISSUE-REGISTER.md) · **Routes:** [`ROUTE-INVENTORY.md`](ROUTE-INVENTORY.md)

---

## Verdict first

**CONDITIONAL PASS.**

The audit ran in full against a real, running instance with synthetic data, and produced the
evidence it was asked for. One **MAJOR** item needs your decision before any implementation phase
can safely begin (§8). Nothing CRITICAL was found, and the three issues that looked CRITICAL on
first sight were each disproved by evidence (§9).

**Design Health (Nielsen, 10 heuristics): 23/40** — *Acceptable; significant work needed.*
**Audit Health (5 technical dimensions): 12/20** — *Acceptable; significant work needed.*

The headline is not "this interface is bad". It is that **the product's intelligence lives in its
domain thinking and its words, and its weaknesses are concentrated in a handful of systemic,
single-root-cause defects** — most of which are one change in one shared component away from being
fixed across hundreds of call sites.

---

## 1. Method, and what was actually done

Everything below was executed. Where something could not be done, it says so.

| Step | Status |
| --- | --- |
| Isolated stack: PostgreSQL 16 + PostgREST 12.2.3 + the repo's Supabase-compatible gateway | **Run.** Built from the repository's own `documentation/source/test-stack/` |
| All 52 migrations applied to an empty database | **Run.** `52 migrations applied` |
| Synthetic demo data | **Run.** The repository's own `supabase/seed.sql`: 12 members, 143 transactions, 8 loans, 3 loan products, 3 financial accounts |
| Synthetic logins for every role | **Run.** 9 accounts (8 staff roles + 1 member bound to `BND26001`) |
| Production build served and audited | **Run.** `next start` on `127.0.0.1:3000` |
| TypeScript, ESLint, production build, unit suites | **Run.** §3 |
| Repository's own responsive audit | **Run**, after fixing it (INF-001). 45/45 clean |
| Automated sweep: 76 routes × 3 viewports | **Run.** 228 rendered captures, 255 attempts |
| Role × route access matrix by real sign-in | **Run**, with a corrupted first attempt detected and discarded (§7) |
| Impeccable detector over source | **Run.** 240 files |
| Impeccable detector over rendered pages, authenticated | **Run** by Assessment B via CDP: 10 valid scans |
| Impeccable `critique` Assessment A — design review | **Run** as an isolated subagent |
| Impeccable `critique` Assessment B — detector evidence | **Run** as an isolated subagent |
| Baseline screenshots | **Run.** 228 PNGs at 1440×900, 834×1112, 390×844 |

**Critique method: dual-agent.** Assessment A (design review) and Assessment B (detector and
browser evidence) ran as two isolated subagents that could not see each other's output, as the
Impeccable `critique` command requires. No degraded banner applies.

**Not done, and why:**

- **The `/dev/preview/*` fixture routes produced no rendered evidence.** They are double-gated in
  production (middleware drops `/dev` from `PUBLIC_PATHS`, and each page calls `notFound()`), and
  the audited instance is a production build. Starting a second `next dev` server would have shared
  `.next/` with the running one and broken it mid-audit. Their scans returned an empty set over a
  *not-found body*, which is not evidence of a clean page, and are reported as invalid rather than
  as passes.
- **No human-visible browser overlay.** This is a headless container; Impeccable's `live-server`
  injection step has no viewer, so it was skipped rather than faked.
- **No real customer data was used at any point.** Everything is the repository's committed
  synthetic seed on a throwaway local database. Several of the repo's own scripts assert
  loopback-only hosts; those assertions were left in place, and the new audit harness has one too.

### Skills actually loaded and used

| Skill | Used for |
| --- | --- |
| `impeccable:impeccable` | The command surface. `reference/audit.md`, `reference/critique.md`, `reference/operate.md` and `reference/critique-rubric.md` were read and followed; the bundled detector was run over source and over rendered pages |

**Two of the three skills named in the phase brief do not exist in this installation.**
`mattpocock-skills:diagnosing-bugs` is installed but was not needed — this phase diagnosed no
runtime bug. `/mattpocock-skills:ask-matt` and `/mattpocock-skills:setup-matt-pocock-skills` are
**not installed**; the full enabled-skill list was queried to confirm it. The installed
`mattpocock-skills` set is `diagnosing-bugs`, `tdd`, `prototype`, `research`, `domain-modeling`,
`codebase-design`, `code-review`, `resolving-merge-conflicts`, `wizard`, `grilling`,
`writing-for-agents`. No skill was invented or claimed.

---

## 2. Repository discovery

### Technology and architecture

Next.js 15.5 App Router · React 18.3 · TypeScript 5.6 `strict` · Tailwind 3.4 · Supabase
(Postgres + Auth + RLS). Server Components by default with server actions for every write.
**No UI component library and no animation library** — the design system is hand-built.

Authorization is enforced three times over, by deliberate design (`src/lib/rbac.ts`): navigation
hides what a role cannot use, `requirePermission()` guards the route, and `has_permission()` in
Postgres guards the data. The comment says it plainly: *"Where the app and the database could ever
disagree, the database wins, because it is the one an attacker cannot skip."*

### The design system

| Module | Exports | Adoption |
| --- | --- | --- |
| `ui/primitives.tsx` (913 lines) | 20 | `Money` 125 uses, `Badge` 69, `PageTitle` 50, `Panel` 53, `Avatar` 38 |
| `ui/form.tsx` (580) | 12 | `Field` 223 uses across 45 files, `Button` 134, `Input` 112, `Textarea` 44, `Select` 35 |
| `ui/states.tsx` (251) | 10 | `Alert` 147, `EmptyState` 87, `ErrorState` 53, six skeleton variants |
| `ui/status.tsx` (92) | 6 | Domain status badges |
| `ui/scroll.tsx` (471), `ui/Modal.tsx` (130), `ui/icon.tsx` | — | `ScrollRow` in 22 files |
| `layout/` (8 components) | — | `StaffShell`, `MemberShell`, `Sidebar`, `Hero`, drawers and rails |

This is a **mature, well-adopted design system**, not a veneer. Loading, empty and error states
are systematised and genuinely used. Five exports are dead (UI-008) and one is shadowed by a local
reimplementation (UI-007), which is a small amount of loose thread for a system this size.

### Tokens and global styles

`tailwind.config.ts` holds **61 colour tokens** plus radii, spacing, a type scale, an elevation
ramp, three keyframes and two Tailwind plugins. It is documented at length, including the reasoning
for the 2026 re-map (`surface` white on a cool-grey `background`). `src/app/globals.css` (446
lines) carries base type, the focus ring, a bespoke scrollbar, print rules and the motion
preference — each with its reasoning written down.

The token system's integrity is good **at full opacity** and breaks down at reduced opacity
(UI-018) and on the signed-out screens (UI-006).

### Routes and modules

**83 page routes** (12 dynamic), 5 route handlers, 5 layouts, plus `loading`/`error`/`not-found`.
Four route groups: `(auth)`, `(member)`, `(staff)`, and an unguarded `/dev` harness that 404s in
production. Full table in [`ROUTE-INVENTORY.md`](ROUTE-INVENTORY.md).

### Roles and their interfaces

Nine roles — eight staff, one member — stored as **rows**, not an enum in code, so the SACCO can
invent roles. Six staff dashboards plus the member portal. `super_admin` holds no explicit
permission rows and is handled implicitly.

| Role | Dashboard | Explicit permissions |
| --- | --- | --- |
| `super_admin` | Administration | implicit (0 rows) |
| `admin` | Administration | 29 |
| `manager` | SACCO overview | 27 |
| `cashier` | Cashier desk | 9 |
| `accountant` | Finance | 7 |
| `loan_officer` | Loans desk | 5 |
| `field_officer` | Collections | 2 |
| `viewer` | SACCO overview | 2 |
| `member` | Portal | 2 |

### Shared and duplicated components

**No significant duplication was found**, which was a surprise worth stating since the brief
expected it. Four specific suspicions were each investigated and cleared — `finance/SearchBox`,
`finance/Pager` and `finance/DocStatusBadge` all *compose* the design system rather than
duplicating it, and all eight CSS modules have importers. The one real duplication is a local
`Card` in the member profile page shadowing the exported one (UI-007).

### Responsive conventions

Mobile-first Tailwind: 139 `sm:`, 104 `md:`, 91 `lg:`, 36 `xl:`. Shared primitives carry the
responsive behaviour (`ScrollRow` in 22 files, a 44px `h-touch-target-primary` token, a
`.sticky-actions` pattern). Tables become cards on narrow screens. Pinch-zoom is explicitly
permitted to `maximumScale: 5`, with a comment refusing the Stitch export's zoom lock because it
fails WCAG 1.4.4.

### Testing infrastructure

A substantial, honest suite: 38 check and helper scripts in `scripts/`, 12 SQL suites under
`supabase/tests/`, and a 4-job CI workflow (`static`, `migrations`, `database`, `rest-security`). The browser-based checks mostly
accept `CHROMIUM_PATH`; the one that did not was the responsive audit itself (INF-001, fixed).

### Existing documentation and known issues

`README.md` (50 KB) is unusually complete and includes a candid *Known limits* section. The six
limits it lists are **business/functional decisions, not UI defects** — no payment gateway in Phase
One, CSV rather than true `.xlsx`, flat-rate interest by default, document uploads recorded rather
than stored. `docs/DESIGN-FIDELITY.md` records the Stitch port honestly. `docs/RESPONSIVE.md`
declares itself partly superseded, and now demonstrably is (DOC-001).

---

## 3. Baseline — all green

Recorded **before** any modernization change, so a later regression is attributable.

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASS** — exit 0, no errors |
| ESLint | `npm run lint` | **PASS** — exit 0, no warnings |
| Production build | `npm run build` | **PASS** — exit 0, all 83 routes compiled |
| Money formatting | `npm run test:money` | **PASS** — 23/23 |
| Phone validation | `npm run test:phone` | **PASS** — 36/36 |
| Clean install + 52 migrations + seed | `documentation/source/test-stack/clean-install.sh` | **PASS** |
| Responsive audit (5 public routes × 9 widths) | `scripts/responsive-check.mjs` | **PASS — 45/45** after INF-001 |
| Console errors across 228 rendered pages | audit harness | **0** |

**Pre-existing failures: none.** Every gate was green at the baseline commit. One piece of tooling
could not be *run* (INF-001) — that is a tooling defect, not a failing test, and it is now fixed.

**What was not run, and why** — recorded as not attempted, never as passes:

- `npm run test:db` and the REST-security suite: they need the full CI service-container topology
  and exercise the protected database layer this phase does not touch.
- The fixture-backed review scripts (`dashboard-accessibility-check.mjs`, `ui-refinement-check.mjs`,
  `preview-shots.mjs` and the other `*-check.mjs` scripts that drive `/dev/preview`): those routes
  return 404 under `NODE_ENV=production`, and the audited instance is a production build. Running
  them would have needed a second `next dev` server sharing `.next/` with the running one.
- The remaining `scripts/*-check.mjs` were not exercised exhaustively; the audit used its own
  harness so that one instrument covered all 76 routes uniformly rather than stitching together
  scripts with different scopes.

---

## 4. Audit Health Score — 12/20

| # | Dimension | Score | Key finding |
| --- | --- | --- | --- |
| 1 | Accessibility | **2**/4 | Every input placeholder in the product sits at 2.83–3.39:1; `Field`'s hint and error text is never associated with its control |
| 2 | Performance | **2**/4 | The icon font is a third-party render-blocking dependency whose failure mode prints glyph names over the member's balance |
| 3 | Theming | **2**/4 | A strong, documented 61-token system — and the signed-out screens run on a second, undeclared palette |
| 4 | Responsive Design | **3**/4 | Zero horizontal overflow across 228 rendered pages; checkbox targets are 20×20px |
| 5 | Implementation Integrity | **3**/4 | Coherent and product-specific; 2 detector findings in 214 components |
| **Total** | | **12/20** | **Acceptable — significant work needed** |

### Implementation Integrity verdict — PASS

**Does this express a coherent, product-specific system? Yes.**

The deterministic scan found **2 findings across 240 files** (UI-011, UI-012), both verified as
true positives and both cosmetic. There is one gradient token in the entire product, three
keyframes, eleven `animate-*` usages. This is not generated-looking work.

The product-specific evidence is strong and was observed on screen, not inferred: a three-way
treasury of *Cash at Merchant / Cash at Bank / Cash at Hand* with MTN Mobile Money as a
first-class account; loan products named Business, Emergency and School Fees; members numbered
`BND26xxx` on `+256 77x` numbers in Mayuge District; *Member Number or Phone Number* — not email —
as the sign-in identifier; and policy written into the interface where it is needed rather than
into a help page ("A month without a deposit raises no arrears and no penalty").

The one real drift is that **the signed-out screens and the application interior look like two
different products** (UI-006) — glassmorphic, gold-trimmed, fluid `clamp()` type on `/login`
against flat navy, neumorphic, fixed-rem type inside.

---

## 5. Design Health Score — 23/40

From Assessment A, which scored all ten heuristics against the rendered product.

| # | Heuristic | Score | Key issue |
| --- | --- | --- | --- |
| 1 | Visibility of system status | 3 | A disabled **Review** button gives no reason; the money field silently rewrites input |
| 2 | Match system ↔ real world | **4** | The product's strongest dimension. Blemish: a native date input renders `11/30/2026` two clicks before a confirm screen reading `30 Nov 2026` |
| 3 | User control and freedom | 3 | Escape closes dialogs; breadcrumbs present. The install sheet seizes the screen unbidden |
| 4 | Consistency and standards | 2 | The same ledger is a table in a dashboard widget and a card list on its own page; `UGX 4,354,000` and `UGX 4.4M` within 400px |
| 5 | Error prevention | 2 | A real two-step Review → Confirm, in front of the least-guarded field in the product |
| 6 | Recognition over recall | 3 | Icons always paired with labels. Five reminders all truncate to `Loan repayment · Muso…` |
| 7 | Flexibility and efficiency | **1** | No keyboard shortcuts anywhere; the money modal opens focused on its close button; no date filter on a 143-row ledger |
| 8 | Aesthetic and minimalist | 2 | `/staff` is 5,860px tall in a 779px phone window and repeats the same three figures twice |
| 9 | Error recovery | **1** | Five invalid values into the money field produced zero messages |
| 10 | Help and documentation | 2 | Good inline policy copy; `/help` exists and nothing links to it (UI-017) |
| **Total** | | **23/40** | **Acceptable — significant work needed** |

### Where the two assessments disagreed, and how it resolved

This is the most useful thing the dual-agent method produced.

**Assessment A concluded "contrast is not this product's problem"** — it re-measured its own
first-pass findings from rendered pixels, found most were gradient artefacts, and kept only two
marginal failures on the login card. **Assessment B independently found 18 low-contrast failures**
with reproducible arithmetic.

Both were right about different things, and the reconciliation is the actual finding. I computed
it a third way, from the committed token values:

| `on-surface-variant` `#5a6782` | on `#ffffff` | on `#eef2f9` | Verdict |
| --- | --- | --- | --- |
| at 100% | **5.68:1** | **5.06:1** | PASS — this is what A sampled |
| at 80% (`/80`) | 3.70:1 | **3.39:1** | FAIL |
| at 70% (`/70`) | 3.01:1 | **2.83:1** | FAIL |

**The token is fine; every translucent use of it fails.** My computed values match Assessment B's
rendered measurements to two decimal places (`#8c95a8` → 3.01, `#78839a` → 3.39, `#7b859b` → 3.70),
so two independent methods agree. And the single worst instance is `CONTROL_BASE` in
`ui/form.tsx:255`, which carries `placeholder:text-on-surface-variant/70` — **every input
placeholder in the product**. That is UI-018, and neither assessment alone would have found it.

---

## 6. What the automated sweep measured

228 rendered pages (76 routes × 3 viewports), each probed in-page.

| Metric | Desktop 1440 | Tablet 834 | Mobile 390 |
| --- | --- | --- | --- |
| Page-level horizontal overflow | **0** | **0** | **0** |
| Elements overflowing the viewport unclipped | **0** | **0** | **0** |
| Broken images | **0** | **0** | **0** |
| Images without `alt` | **0** | **0** | **0** |
| Buttons without an accessible name | **0** | **0** | **0** |
| Duplicate element ids | **0** | **0** | **0** |
| Pages with no `h1` | **0** | **0** | **0** |
| Console errors | **0** | **0** | **0** |
| Heading-level skips | 26 | 26 | 27 |
| Pages with more than one `h1` | 12 | 12 | 11 |
| Inputs without a label | 7 | 7 | 7 |
| Tap targets under 24px *(after exclusions)* | 60 | 51 | 60 |
| Text clipping *(after exclusions)* | ~0 | ~0 | ~0 |

**Two metrics had to be corrected before they could be reported**, and the raw numbers would have
been badly misleading:

- **Text clipping: raw 2,862 → real ≈ 0.** 2,767 of the desktop hits are Material Symbols icon
  spans, whose box is sized to the font while the glyph's line box is ~2px taller — an artefact of
  `icon.tsx` setting explicit `width`/`height`, not clipped text. Nearly all of the 95 residual are
  `label.sr-only` elements, which are *supposed* to be clipped. **There is no meaningful text
  clipping anywhere in this product.**
- **Tap targets under 24px: raw 185 → real 60.** 125 are inline text links, which WCAG 2.5.8
  exempts, and `sr-only` file inputs. The real residual is dominated by one component: the
  **checkbox at 20×20px**, 108 instances across the sweep (UI-019) — the same control whose border
  measures 2.94:1 (UI-003). One component, two conformance failures.

Both heading findings reduce to one root cause each, which makes them cheap to fix:

- **26 heading skips**: `PageTitle` renders `<h1>` (`primitives.tsx:700`) and `Panel` renders
  `<h3>` (`:147`). **No component renders an `<h2>`.** Any page that is a `PageTitle` plus a
  `Panel` — which is most of them — skips a level (UI-020).
- **12 duplicate `h1`s, all member-portal**: `TopAppBar.tsx:71` renders the brand name as `<h1>`
  and `Hero.tsx` renders the page heading as another (UI-021).

---

## 7. Integrity of this audit's own evidence

Recorded because an audit that cannot be checked is not evidence.

**A first access-matrix run produced 553 rows, 84 of which were fabricated.** The Chromium renderer
died part-way through the `admin` and `manager` sweeps under memory pressure; because the harness
derived each result from `page.url()`, every row after the crash recorded the *last known URL* as a
redirect — 45 rows claiming `redirect:/staff/members/…/ledger` for routes that were never visited.

It was caught because the rows carried their error text alongside the outcome. Three changes
followed: the harness now returns `error:browser-closed` instead of inventing a redirect, abandons
and discards a role whose renderer dies rather than topping up corrupt data, and writes after each
role so a crash costs one role instead of the run. The affected roles were purged and re-run.

Had the error field not been recorded, this audit would have published a confident, wrong
authorization matrix. The same caution applies to the two corrected metrics in §6 and to
Assessment B's finding that 14 of its 16 prescribed URL scans were redirect artefacts rescanning
`/login` under another route's name.

---

## 8. Issues requiring your approval

### MAJOR-01 — Sub-shilling amounts are stored and displayed in a currency with no subunit

**This is the one item that must be decided before an implementation phase begins, and it is not a
UI defect in origin.**

Every money column is `numeric(16,2)`. The product displays `UGX 104,568,166.69` as total SACCO
funds, `UGX 54,553,166.69` as Cash at Hand, and carries a `UGX 0.02` loan repayment in the ledger.
The Ugandan shilling has no circulating subunit.

**Root cause — established, not assumed.** I queried every transaction in the seeded database by
type:

| Type | Rows | With a fractional amount |
| --- | --- | --- |
| `loan_repayment` | 14 | **14** |
| `monthly_savings` | 90 | 0 |
| `fee` | 14 | 0 |
| `share_purchase` | 9 | 0 |
| everything else | 16 | 0 |

**Only computed loan instalments carry fractions.** The values are `76,666.67` (a 2,300,000
schedule divided into equal instalments) and `88,333.33`, with `UGX 0.02` as the final rounding
remainder on loan `LN261130008`. No user-entered amount is fractional anywhere.

So this originates in the **instalment schedule arithmetic in the protected database layer**, not
in the UI. Assessment A attributed it to `MoneyInput`'s two-decimal handling; that is incorrect,
and the query above is why.

**Why it needs approval.** Fixing it properly means changing how loan instalments are rounded and
how the remainder is carried — a financial calculation, explicitly protected by the governance.
Fixing it cosmetically in the UI would *hide* a ledger that does not sum to its parts, which is
worse.

**Options, for your decision:**

1. **Do nothing.** The arithmetic is correct; only the presentation is unidiomatic. Lowest risk.
2. **Presentation only** (Phase 2, UI scope): round displayed totals to whole shillings while
   keeping stored precision. Cheap, but a displayed total may then differ from the sum of its
   displayed rows by a shilling — in a financial product that is a support call, so I do not
   recommend it on its own.
3. **Round at the schedule** (needs approval; touches protected logic): generate instalments in
   whole shillings and carry the remainder into the final instalment. Removes the artefact at
   source and makes a printed schedule add up. This is the correct fix and it is a business-logic
   change, requiring its own testing against `supabase/tests/`.

**Recommendation: option 3, as a separately approved piece of work with its own test evidence**,
with option 1 until then. I have not touched it.

### No CRITICAL issues

Nothing in the audit put data integrity, financial accuracy, authorization or audit trails at risk.
§9 records the three candidates that were investigated and cleared.

---

## 9. Suspicions investigated and disproved

Each of these would have been a serious finding. Each was checked and is not one.

**1. "The money field accepts zero and 100 trillion with no validation" — not a financial-integrity
failure.** Assessment A demonstrated, correctly, that `MoneyInput` silently strips a minus sign,
accepts `0` and `99,999,999,999,999`, truncates `12.345`, and shows **no message** for any of it,
while leaving the Review button enabled. But its conclusion — that "the only thing between them and
the ledger is a screen that faithfully summarises the wrong number" — is wrong. The server stands
between them:

```js
// src/app/actions/treasury.ts:39-42  — and the identical schema in financial.ts:24-27
const money = z.coerce.number({ invalid_type_error: 'Enter an amount.' })
  .positive('Enter an amount greater than zero.')
  .max(99_999_999_999, 'That amount is too large.');
```

`amount: money` guards every money-recording action in `treasury.ts` (lines 208, 332, 390, 554,
701), including the member-collection path the cashier uses. `0` fails `.positive()`;
`99,999,999,999,999` fails `.max()`. Both are rejected before they reach Postgres.

So the defect is real but it is **MINOR**: the user is allowed to walk through a two-step
confirmation carrying a value the server will refuse, and finds out at the end instead of at the
field. Registered as UI-022, P2 — not as a CRITICAL financial-integrity issue, because it is not
one.

**2. "`/staff/finance/new/collection` has a weaker authorization guard than its siblings."** It uses
`requireUser()` where every other `/staff/finance/new/*` route uses `requirePermission('finance.record')`.
Reading the page shows the guard is immediately below: `canAny(user, 'finance.record', 'savings.record')`
with a redirect on failure. The wider guard is deliberate — a cashier or field officer who holds
`savings.record` must be able to record a member collection. A grep for `requirePermission` simply
does not see `canAny`. **Not a defect.**

**3. "Six `/dev/preview/*` routes carry no permission guard."** They are double-gated: `middleware.ts:31`
drops `/dev` from `PUBLIC_PATHS` when `NODE_ENV === 'production'`, and all six pages independently
call `notFound()`. Verified live against the production build — all six return **307** to `/login`.
**Not a defect**, and confirmed independently by Assessment B.

---

## 9a. The authorization cross-check

The brief asks for the route inventory to be cross-checked against the router, the navigation, the
permissions and the pages actually reachable. That check was run against the real rule rather than
an assumed one, and it took two attempts — the first attempt is worth recording because it would
have produced a serious false alarm.

**First attempt: 106 apparent authorization disagreements.** Comparing each role's observed access
against its rows in `role_permissions` suggested that `manager` and `viewer` were rendering
thirteen staff screens they held no permission for. Reported as-is, that is an authorization
bypass, and under the governance a CRITICAL finding.

**It was wrong.** The authority is `has_permission()`, not the raw join:

```sql
and (u.role = 'super_admin'
     or p.is_core
     or exists (select 1 from role_permissions rp
                 where rp.role_key = u.role and rp.permission_key = p_key))
```

Seven permissions are `is_core` — `dashboard.staff`, `members.view`, `savings.view`,
`transactions.view`, `reports.view`, `categories.view` for staff, and `portal.view` for members —
and are held by every active role of that scope **without a `role_permissions` row**. Every one of
the 106 "disagreements" was one of those five staff permissions. The product was right and the
check was wrong.

**Second attempt, against `has_permission()`'s actual rule:**

| Cross-check | Pairs | Disagreements |
| --- | --- | --- |
| Permission-guarded staff role × route | 424 | **1** |
| Member-scoped role × route | 144 | **0** |

The single disagreement is UI-031: `/staff/finance/new/collection` accepts
`canAny('finance.record', 'savings.record')`, but its layout requires `finance.view`, so the
`savings.record` branch is unreachable. It **fails closed** — the effective access is narrower than
either guard alone, never wider — and the one affected role, `field_officer`, reaches its
collection workflow at its own landing page instead. Registered as a code-clarity issue that
touches authorization, so documented rather than fixed.

**Conclusion: no authorization defect.** 567 of 568 role × route pairs behave exactly as the source
guards and the database rule say they should, and the single exception is more restrictive than
advertised, not less.

---

## 10. What is genuinely good

Stated because a modernization that does not know what to protect will destroy it.

1. **The money confirmation step.** A navy summary card, a definition list including *"Saved this
   month after this — UGX 50,000"* (the resulting state, not just the input), and an amber panel
   reading *"Check these details. Once recorded, a payment can only be corrected by a reversal."*
   That is the correct emotional register for handling a member's savings, and most admin tools
   ship a bare "Are you sure?".

2. **Domain copy that does real work.** *"Savings are open: a member saves any amount they choose,
   whenever they choose. A month without a deposit raises no arrears and no penalty."* removes a
   question a member would otherwise telephone the office about. **This copy must survive any
   redesign.**

3. **Reversal is a first-class state**, rendered as a struck-through amount with an amber badge
   rather than a deleted row — append-only ledger discipline made visible.

4. **Accessibility decisions that were made deliberately and documented**, including refusing the
   Stitch export's zoom lock because it fails WCAG 1.4.4, a global `:focus-visible` ring the export
   lacked, and `aria-hidden` on every icon so ligature text never pollutes an accessible name.

5. **The responsive foundation is sound.** Zero horizontal overflow across 228 rendered pages at
   three widths, the member register transforming from table to cards, 45/45 on the repository's
   own nine-width audit.

6. **The engineering baseline is clean** — typecheck, lint, build and both unit suites green, zero
   console errors across every route, and a codebase whose comments explain *why* far more often
   than *what*.

---

## 11. Recommended phase sequence

Derived from the register. Nothing here is authorized; it is a proposal.

| Phase | Theme | Issues | Why first |
| --- | --- | --- | --- |
| **2** | Design-system integrity and accessibility | UI-001, 002, 003, 005, 006, 007, 008, 009, 010, 018, 019, 020, 021, 022 | Almost all are single-root-cause fixes in shared components. UI-018 and UI-001 each fix hundreds of call sites from one file |
| **3** | Information architecture and flows | UI-017, the install-sheet hijack (UI-023), the ledger density problem (UI-024), the collect-savings flow (UI-025) | Needs Phase 2's primitives to be trustworthy first |
| **4** | Performance | UI-014, UI-015, UI-016 | Self-hosting the icon subset also resolves the P0 failure mode |
| **5** | Motion and polish | UI-004, remaining P3s | Last, as always |

Suggested Impeccable commands, in priority order:
`/impeccable harden` (UI-001, UI-022) → `/impeccable extract` (UI-006, UI-018) →
`/impeccable adapt` (UI-019, UI-021) → `/impeccable optimize` (UI-014) →
`/impeccable layout` (UI-024) → `/impeccable polish`.

---

## 12. Evidence

| Artefact | Location |
| --- | --- |
| Baseline screenshots, 228 PNGs at three widths | `docs/ui-modernization/screenshots/before/{desktop,tablet,mobile}/` |
| *Limitation:* 225 of the 228 are **viewport-height, not full-page** | The shells scroll an inner pane rather than the document (UI-030), so Playwright's `fullPage` has nothing extra to capture. Only the three signed-out routes, which do not use the shell, captured their full height. The in-page probe measurements below are unaffected — they walk the whole DOM regardless of scroll position |
| Icon-font failure, before and after | `docs/ui-modernization/screenshots/before/evidence/` |
| Per-route probe measurements | `docs/ui-modernization/screenshots/before/report.json` |
| Role × route access matrix | `docs/ui-modernization/screenshots/before/access-matrix.json` |
| Audit harness (new) | `scripts/ui-audit-capture.mjs` |
| Route-inventory generator (new) | `scripts/ui-audit-inventory.mjs` |
| Repository's own responsive output | `screenshots/` (gitignored by existing policy; 45/45) |
