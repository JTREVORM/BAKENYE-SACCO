# Phase 3 — verification record

Baseline `8e48c82`. Branch `ui-modernization`. Everything below was run; where something could
not be run, it says so and why.

## Static gates (mirrors the `static` job in `.github/workflows/ci.yml`)

| Gate | Result |
| --- | --- |
| `npm ci` | clean |
| `npm run typecheck` (`tsc --noEmit`) | **pass**, no output |
| `npm run lint` (`eslint .`) | **pass**, 0 errors 0 warnings |
| `npm run build` (`next build`) | **pass**, compiled successfully |
| `npm run test:money` | **23/23** |
| `npm run test:phone` | **36/36** |
| `node scripts/numbering-check.mjs` | **BLOCKED — could not run.** See below. |

**The numbering check could not run, and is recorded as a blocker rather than a pass.** It needs a
database with the full `supabase/migrations` applied; this session's isolated stack is built from
`documentation/source/` and has no `doc_counters` relation (`relation "doc_counters" does not
exist`). What can be said without running it: `scripts/numbering-check.mjs` and the whole of
`supabase/` are **byte-identical** to the Phase 3 baseline, so nothing this phase changed is in
its scope.

## Browser verification

All against the isolated local stack on 127.0.0.1 with the repository's own synthetic seed. No
real member data was used, and every script asserts loopback-only.

| Check | Result |
| --- | --- |
| `scripts/responsive-check.mjs` — the nine-width audit | **45/45 clean** |
| `scripts/ui-audit-capture.mjs shots` — 76 routes × 3 viewports × 9 roles | **255 captures**, 0 console errors, 0 routes lost |
| `scripts/ui-audit-functional.mjs` — functional regression | **24/24** |
| `scripts/ui-audit-money.mjs` — 8 routes × 5 widths × 2 audiences | **85 page loads**, 0 clipped, 1 split, 1 chart label under 12px |
| `scripts/ui-audit-pixel-contrast.mjs` — text on gradients and photographs | **0 failures**, 0 inconclusive |
| `scripts/ui-audit-contrast.mjs` — computed contrast | **0 computed failures** |
| `scripts/ui-audit-keyboard.mjs` — Tab traversal, Escape, overlaps | 40 stops, **0 without a visible ring**, skip link first, drawer closes on Escape and returns focus, **0 genuine overlaps** |
| Authentication, by hand in a browser | **5/5** — see below |

### Authentication (required because MAJOR-02 touched the sign-in screen)

| Check | Result |
| --- | --- |
| Valid credentials sign in | PASS → `/staff/admin` |
| Invalid password rejected | PASS → stays on `/login` |
| An error message is shown | PASS |
| Unknown identifier rejected | PASS → stays on `/login` |
| Sign out ends the session | PASS → `/login`; `/staff/members` then redirects to `/login?next=…` |

## Before → after across the whole matrix

`ui-audit-compare.mjs after phase3`, Phase 2's final capture against Phase 3's:

| metric | desktop | tablet | mobile |
| --- | --- | --- | --- |
| routes measured | 76 → 76 | 76 → 76 | 76 → 76 |
| page horizontal overflow | 0 → 0 | 0 → 0 | 0 → 0 |
| heading-level skips | 0 → 0 | 0 → 0 | 0 → 0 |
| inputs without a label | 0 → 0 | 0 → 0 | 0 → 0 |
| overlapping controls | 83 → 72 | 111 → 106 | 16 → 16 |
| text clipping (real) | 21 → 18 | 20 → 22 | 13 → 14 |
| console errors | 0 → 0 | 0 → 0 | 0 → 0 |

### The clipping deltas are the harness's proxy, not regressions — and that was checked, not assumed

The `+2` and `+1` are seven elements, all of the same kind: a `<span>` now carrying
`whitespace-nowrap` whose text is a few pixels wider than its own box. The harness's metric is
`scrollWidth > clientWidth` on the element, which for a `nowrap` span reports *overflow*, not
*loss* — the span's `overflow` is `visible`, so the figure is drawn in full.

Checked three ways rather than argued:

1. **Geometrically** — a script walked each one's ancestors for a box that actually cuts it.
   None found.
2. **For collisions** — the drawn width was tested against every neighbouring text node's
   rectangle. **No overlaps**, on any of them.
3. **By eye** — `/profile` at 390, `/reports` at 390, `/staff/shares` at 834 and `/statements`
   at 834 were opened and read. Every figure renders complete and inside its tile.

An earlier version of this phase did introduce a genuine clipping regression here, caught by this
same sweep and fixed before this record was written: making `Money` non-breaking turned wraps into
clipping on `/statements`, `/reports`, `/profile` and a member detail page, because the money probe
only asked whether an element clipped *itself*, and an amount is a `<span>` whose clipping box is
always an ancestor.

## What I actually looked at, as opposed to captured

Producing a screenshot is not examining one, so this is the honest list of what was opened and
read: `/staff/admin` at 1440, 390 and 1920; `/staff/members` at 1440, 390 and 320; `/staff/transactions`
at 1440; `/staff/loans` at 320; `/staff/shares` at 834; the member dashboard at 1440 and 390;
`/savings` at 320; `/profile` at 390 and 834; `/reports` at 390; `/statements` at 834; the staff
rail expanded at 1440; the staff drawer open at 390; the account dropdown open at 1440; the rail
under keyboard focus at 1440, before and after the focus-ring fix; the Recent Transactions panel
at 1440, three times across the edge-fade work; and the funds strip at 1440.

That is roughly 25 screens examined by eye out of 255 captured. The sweep covers the rest by
measurement. Stating the proportion rather than implying the whole matrix was reviewed visually.

## Instruments corrected during this phase

Three of my own probes were measuring the wrong thing and were fixed before their numbers were
used. Recorded because an instrument that passes a defect is worse than no instrument.

| Probe | What was wrong | How it showed |
| --- | --- | --- |
| `ui-audit-money.mjs` | accepted any element *containing* an amount | 123 "defects", mostly cards legitimately stacking a figure above a caption |
| `ui-audit-money.mjs` | counted line boxes by distinct rounded tops | `UGX` and its digits are separate font runs a pixel apart, so figures that could not wrap were reported as wrapped |
| `ui-audit-money.mjs` | asked only the element whether it clipped | missed a real regression on four routes |
| `ui-audit-pixel-contrast.mjs` | took the 92nd percentile as the text colour | a nav item is ~2% glyph, so it measured navy against navy and called white-on-navy 1.03:1 |
| `ui-audit-pixel-contrast.mjs` | classified by the declared colour | translucent text never lands on its declared colour; the rail's labels came back inconclusive |
| `ui-audit-keyboard.mjs` | never dismissed the install offer | reported the offer's focus and two of its overlaps as the product's |
| `ui-audit-keyboard.mjs` | `.first()` on a loose selector | clicked the drawer's hidden Close button and concluded the drawer would not open |

## Protected boundaries

`git diff 8e48c82..HEAD --name-only` contains **no** path under `supabase/`, `src/app/actions/`,
`src/lib/supabase/`, `src/types/`, `src/middleware.ts`, `next.config.ts`, `vercel.json` or
`.github/`. `src/lib/money.ts`, `src/lib/auth.ts`, `src/lib/rbac.ts`, `src/app/actions/**`,
`tailwind.config.ts` and `scripts/numbering-check.mjs` are **byte-identical** to the baseline.

Nothing under Phase 3's §12 list was touched: no authentication provider, session handling,
password verification, login redirect, recovery logic, authorization rule, security policy,
database function or rate-limiting behaviour. The sign-in work was `login.module.css` only.
