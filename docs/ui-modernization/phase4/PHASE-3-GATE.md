# Phase 4 §3 — Phase 3 corrective verification gate

Run before any Phase 4 interface work. Baseline `65e56db`; this gate ends at `f150866`.

## 1. The CRITICAL Phase 3 defects cannot be reproduced

| Defect | Where it was | Status now |
| --- | --- | --- |
| F1 — a member's savings rendered `UGX 426,00` | `/profile`, `/reports` @320 | **Gone.** Measured: ink inside its box at 320/345/360/390/768/834; screenshot read by eye |
| F2 — the share price rendered `UGX 10,00` | `/staff/shares` @768–810 | **Gone.** Renders `UGX 10,000` complete — on two lines, with the currency above the digits. The ledger recorded that split; this sentence originally did not, which an independent review flagged. Complete and readable is the safe failure; it is not the tidy one |
| F3 — a hero figure 43px outside its panel | `/staff` @320 | **Gone.** Both figures complete and inside the card; 2px of glyph box, nothing visible |

Across **327 monetary elements on 85 page loads**: **0 clipped, 0 wrong digits, 0 lost signs.**

## 2. The instruments were tested before they were trusted

A probe that passes correct implementations but cannot detect defective ones is not a release
gate. Both probes now run against deliberately defective fixtures in `scripts/fixtures/`, which
are never imported by the application. The detection logic moved into `scripts/lib/` so the
self-test exercises **the same code the audit runs** — a self-test that re-implements its subject
only proves two copies of a belief agree.

`node scripts/ui-audit-selftest.mjs` → **24/24 controls behave as required.**

| Must be detected | Result |
| --- | --- |
| past the viewport edge (two cases) | caught |
| cut by a clipping ancestor | caught |
| text overflowing its own element box | caught |
| painted over by an opaque sibling | caught |
| silently shortened with an ellipsis | caught |
| the minus sign cut off a negative amount | caught |
| rendered digits disagreeing with the stated value | caught |
| a compact figure clipped by its card | caught |
| focus: transparent outline, transparent shadow, ring overridden by a later shadow, zero-width outline | all four caught |

| Must NOT be detected | Result |
| --- | --- |
| an ordinary figure with room; a figure that wraps; one past the viewport inside a horizontal scroller; one overlapped by a *transparent* sibling; zero, small and fractional amounts; a long figure in a generous container; a compact figure with room | none tripped |
| focus: a real outline, a real shadow ring | both accepted |

### What the controls found — the point of having them

The first run **failed 5 of 8** negative controls.

- Two were my fixture not reproducing what it claimed: a "clipped" case that merely wrapped, and
  an "offscreen" case that was never offscreen.
- Three were real probe defects. The grouping key omitted the new flags, so a defective element
  was merged into a clean one sharing its class — a figure whose digits disagreed with its stated
  value was folded into a row reporting nothing wrong.

Then, separately, **looking** found what measuring still could not: at 768px `/staff/shares` cut
`UGX 3.5M` by 6px against its own card while the probe called the page clean. Cause: compact money
renders its currency in a child span, and the probe's text extraction skipped any element with
both its own text and a child — **every compact figure in the product was invisible to the gate.**
Fixed, pinned with its own control, and the underlying layout fixed: three stat cards from 640px
left ~110px of inside width for a figure needing 115px, so the row is three-up only from `lg`.

## 3. MAJOR-02 and UI-029 closure, verified

**MAJOR-02 — closed visually.** `/login` now renders on a solid light surface with no
glassmorphism and no zero-offset halo; inspected at 1440 and 390. Pixel-sampled contrast puts the
Sign In label at 12.41:1 on its gradient. The change was `login.module.css` only — the form, its
action, its fields, its redirect and all authentication code are byte-identical.

*Not claimed:* the screen still carries ~78 raw hex values rather than token references, so
Theming does not reach 4. And, read against the craft floor, its left panel still uses a
tracked-uppercase kicker above the headline and four generic trust badges. Both are **brand copy
and brand composition**, recorded for your decision rather than changed unilaterally.

**UI-029 — closed as judged.** The gold rail marker **stays**: two dashboard CSS modules draw and
depend on it, and removing it once produced gold-on-gold at 1.16:1 on five staff screens. The hero
kicker keeps its words and became a pill. **Phase 4 re-opens this**, because UI-036 is now
approved and the chrome may be edited — so the marker can finally be resolved at its source
rather than worked around.

## 4. Scope of the 85 monetary-probe page loads, recorded precisely

| | |
| --- | --- |
| Staff routes (9) | `/staff/admin`, `/staff`, `/staff/members`, `/staff/transactions`, `/staff/savings`, `/staff/loans`, `/staff/finance`, `/staff/reports`, `/staff/shares` |
| Member routes (8) | `/`, `/savings`, `/loans`, `/transactions`, `/profile`, `/statements`, `/reports`, `/shares` |
| Widths (5) | 320, 390, 768, 1280, 1440 |
| Total | 17 routes × 5 widths = **85 page loads**, **327 monetary elements** |
| Roles | one per audience — `super_admin` and `member` |

**This is not whole-application coverage** and must not be read as such: 17 of the ~76 routes, and
2 of the 9 roles. Phase 4 widens it.

## 5. Recovered scores, using the original rubrics

Phase 3 never recorded these. Re-derived now against the same rubrics Phases 1–2 used.

### Design Health (Nielsen's ten heuristics, 0–4, /40)

| # | Heuristic | P2 | P3 | Why |
| --- | --- | --- | --- | --- |
| 1 | Visibility of system status | 3 | 3 | Skeletons, status badges and submission feedback unchanged |
| 2 | Match system / real world | 3 | 3 | SACCO vocabulary and UGX conventions unchanged |
| 3 | User control and freedom | 2 | 2 | Reversal exists; still no undo on ordinary actions |
| 4 | Consistency and standards | 3 | 3 | MAJOR-02 unified the sign-in, but the dashboard chrome is still a third language |
| 5 | Error prevention | 3 | 3 | Unchanged |
| 6 | Recognition over recall | 3 | 3 | Unchanged |
| 7 | Flexibility and efficiency | 2 | 2 | Skip link added; still no shortcuts or command palette |
| 8 | Aesthetic and minimalist | 2 | 2 | Duplicate crest and kicker block gone, but the dominant complaint — `/staff` at 7.5 phone screens repeating the same three figures — is untouched |
| 9 | Error recovery | 2 | 2 | Unchanged; the money field still gives no message (UI-022) |
| 10 | Help and documentation | 2 | 2 | Unchanged |
| | **Total** | **25/40** | **25/40** | **Acceptable** |

### Audit Health (five dimensions, 0–4, /20)

| # | Dimension | P2 | P3 | Why |
| --- | --- | --- | --- | --- |
| 1 | Accessibility | 3 | 3 | A materially stronger 3: skip link (2.4.1 was failing at **level A**), invisible focus rings fixed (2.4.11), contrast verified on gradients from real pixels, keyboard traversal walked. Not 4 while 60 tap targets stay under 24px |
| 2 | Performance | 2 | 2 | No performance work was done. No credit claimed |
| 3 | Theming | 3 | 3 | The sign-in's 78 raw hexes were the stated blocker for 4 and are still raw |
| 4 | Responsive | 3 | 3 | 45/45 and 0 overflow hold; the tap-target residual is unchanged |
| 5 | Implementation integrity | 3 | 3 | Instruments are now trustworthy, but that is tooling. The product still speaks two visual languages (the dashboard chrome) |
| | **Total** | **14/20** | **14/20** | **Good** |

**Neither score moved, and that is the honest result.** Phase 3 was a correctness and verification
phase: it removed defects and made the instruments able to find them, but every band above the
current one is blocked by things Phase 3 did not touch — tap targets, the dashboard chrome, the
sign-in's raw hexes, and dashboard information density. **Those are exactly Phase 4's scope.**

## 6. The numbering-check blocker, restated

`node scripts/numbering-check.mjs` **cannot run in this environment** and is recorded as
**BLOCKED, never as passing**. It needs a database with the full `supabase/migrations` applied;
this session's isolated stack is built from `documentation/source/` and has no `doc_counters`
relation (`relation "doc_counters" does not exist`). `scripts/numbering-check.mjs` and all of
`supabase/` remain byte-identical to the Phase 3 baseline, so nothing changed here is in its
scope — but that is an argument about blast radius, not a substitute for running it.
