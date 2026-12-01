# Phase 3 §4 — Shell, navigation and layout: what I found, and what I propose to do

Baseline `8e48c82`. Every item below is presentation-layer and inside the authorized scope
unless it is marked **MAJOR**, in which case it is described and left for your decision.

Method note: everything here was found by **looking at rendered pages** and then measuring the
cause, not by reading source and reasoning forwards. That ordering is deliberate — it is the
correction Phase 2 needed.

---

## What the shell is, as built

| Piece | Staff | Member |
| --- | --- | --- |
| Outer frame | `StaffShell` — `h-[100dvh] overflow-hidden`, rail + column | `MemberShell` — same frame, rail + column |
| Desktop navigation | `Sidebar` — navy rail, 12 sections, collapsible to 76px | `MemberDesktopRail` |
| Mobile navigation | `Sidebar` as a 300px `<dialog>` drawer | `MemberDrawer` behind `TopAppBar` |
| Header | sticky command bar: menu, global search, Record saving, bell, account menu | `TopAppBar`, `fixed`, `md:hidden` |
| Scrolling | `ScrollArea` one level inside `<main>` | same |
| Banner | `Hero.tsx` — `BrandHero`, `WelcomeHero`, `MemberHero` | `MemberHero` |

Both shells are sound. The defects below are inside that frame, not arguments against it.

---

## P1 — A monetary figure is being clipped, and currencies are detaching from their amounts

**This is the most serious thing in this phase and it is not cosmetic.**

At 320px and 390px the staff register renders a member's savings as `UGX 537…`. The figure is
cut by `truncate`. A cashier reading `UGX 537…` cannot tell 537,500 from 5,370,000.

Separately, on 11 distinct elements the currency breaks onto its own line, leaving `UGX` above the
digits. It happens on `UGX 0`, which rules out "the number is simply too long".

Found with a new instrument, `scripts/ui-audit-money.mjs`, which walks every element whose text
*is* an amount and asks whether it is clipped, split across line boxes, or under 12px. It is
strict about what counts: a first version accepted any element containing an amount and reported
123 "defects", most of which were cards legitimately stacking a figure above its caption. That is
the same artefact class as Phase 1's phantom clipped-text count, so the rule is now direct text
nodes only. The honest figure is **13**, and they are listed in `money.json`.

| Cause | Where | Remedy |
| --- | --- | --- |
| `formatUGX` joins currency and digits with an ordinary space, which is a legal break point | `src/lib/money.ts:41` — **protected, not edited** | Prevent the break in the presentation layer: `Money` renders non-breaking |
| `.value > span { flex-wrap: wrap }` explicitly permits the split on every KPI tile | `KpiCard.module.css:7` | Remove the permission |
| `truncate` on the `<dd>` that holds the amount | `MembersBrowser.tsx:316` | Never truncate a figure; stack the three-column grid below 360px so it has room |

The members table is already inside `ScrollRow arrows="overlay"`, so non-breaking cells widen a
sideways scroller rather than overflowing the page. That is checked, not assumed.

**Verification loop:** `ui-audit-money.mjs` must reach 0 clipped and 0 split, and
`responsive-check.mjs` must stay at 45/45 so the fix trades a wrap for nothing worse.

## P2 — The overlay scroll arrows land on content

`ScrollRow arrows="overlay"` centres its arrows on the scroller. On `/staff/admin`'s Recent
Transactions that puts the `>` directly over the `Status` column heading and the `<` over
`Date & Time`, and the vertical pager sits on the last visible row. The arrows are a real
affordance; their position is wrong.

## P3 — The staff rail shows the crest twice and two different taglines

The lockup carries the crest, the name, and `brand.motto` — *"Together We Grow, Prosper and
Build"*. The footer plaque carries **a second crest** and a **different, hardcoded** tagline,
*"Stronger Members, Brighter Futures"*, which is not in the brand record.

Both phrases are brand content, so **neither is removed**. The duplicated crest is not content,
and the plaque's 90px is the rail's scarcest space. Compact the plaque; keep both phrases.

Recorded, not changed: the member rail puts **Sign out** in this space while staff must find it
in the header menu. That is a real inconsistency, but adding an auth control to the staff rail
sits close enough to §12 that it is yours to approve, not mine to take.

## P4 — The `/staff/members` filter row collides at 320px

`All` / `Activ` / `Sort` / `[Name ▾]` — the Active chip is clipped against the Sort label.

## P5 — ~~Dashboard tiles cost ~300px each at phone width~~ **withdrawn**

I wrote this from a screenshot and it is wrong. The capture was at
`deviceScaleFactor: 2`, so the 300px I measured with my eye was 150 CSS pixels. Measured
properly, a KPI card at 390px is **149px** tall with 16px padding, holding an icon, a label, a
figure and a caption. That is a reasonable density, not a defect, and nothing is changed for it.

Recording the withdrawal rather than quietly dropping it, because an eyeballed number that is
out by a factor of two is exactly the kind of thing that should not survive into a report.

## P6 — UI-030, the scroll architecture — **evaluated, not changed (MAJOR)**

Moving from an inner scroller to document scroll would let Android Chrome reclaim its URL bar and
would fix full-page capture, but it reaches every route, the `ScrollArea` pager, the `fixed`
member `TopAppBar` and the drawer. That is an architectural change, which the governance makes
**MAJOR**. Recommendation and impact are written up for your decision; nothing is changed.

## P7 — UI-029, the hero kicker — reassessed

The kicker carries information: which dashboard you are on. Phase 2 removed it and deleted
"Member Dashboard" outright, which is exactly the loss you ruled out, and it was reverted. So the
**words stay**; only the treatment changes, away from the generic tracked-uppercase block above an
`<h1>`.

## P8 — The gold rail marker — reassessed, stays

Two dashboard CSS modules draw and depend on it (`SuperAdminDashboard.module.css:6–7`). Removing
the span once already produced gold-on-gold at 1.16:1 on five staff screens. It stays, as a
documented, deliberate exception.
