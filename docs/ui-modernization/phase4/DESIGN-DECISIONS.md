# Phase 4 — module design decisions

Per §5: before redesigning a page, decide who uses it, what task they are in, and which
information must stay immediately visible. This records the decisions actually made, and the
reasoning, so a later reader can disagree with the judgement rather than guess at it.

## Method, and which skill principles materially changed the work

Impeccable's **Operate mode** was the primary methodology, as instructed. Three of its positions
changed decisions here rather than merely endorsing them:

1. *"Product UI's failure mode isn't flatness, it's strangeness without purpose … the bar is
   earned familiarity."* This is why Phase 4 did **not** restyle working components for novelty.
   The overview dashboard's problem was never that its tiles looked ordinary; it was that they
   said the same thing twice.
2. The craft floor's **outright ban** on a kicker or eyebrow above a heading — *"no brief earns it
   back"*. This directly contradicted the Phase 3 pill, and forced the question of whether those
   words carried information. On every hero the answer was that the same label was already on
   screen elsewhere. So the pattern went and the words stayed, below the heading.
3. *"Overlays escape their container."* and the Operate rule that **every interactive component
   has default, hover, focus, active, disabled, loading and error** — the standard against which
   the remaining states work is measured, and the reason the focus-ring work of Phase 3 is treated
   as unfinished rather than done.

**Taste-skill** is a Persuade-mode playbook for marketing sites and was deliberately **not**
applied as a build method — the instruction was explicit about this, and most of its machinery
(photographic heroes, dealt palettes, shader scenes, one-section-per-screen) would actively damage
an operational back office. Four of its rules are mode-independent and were used: *one button
pair, one card style, one radius scale, one link look*; **two boxes deep at most**; *one heading
scale*; and *never invent figures*. The last one is why no trend, percentage or comparison was
added to any dashboard in this phase.

**Emil's design-engineering** skill contributed one operative rule: motion conveys state, not
decoration, and high-frequency surfaces should not animate. Nothing was animated in this phase.

**diagnosing-bugs** was not needed in Phase 4 — no genuine runtime defect was encountered. Said
plainly rather than claimed.

---

## `/staff` — the SACCO overview

**Who and what:** a manager or viewer opening the product. They are not in a task yet; they are
deciding which task to be in.

**What was wrong:** the screen stated its headline figures twice. A glass panel over the hero
photograph carried Active Members, Total Savings and Loans Outstanding; the KPI row 300px below
carried Active Members and Total Savings again — and in a different notation. `UGX 4,354,000` in
the panel, `UGX 4.4M` in the tile, 330px apart. Two renderings of one number read as two numbers.

**Decisions.**

| Decision | Why |
| --- | --- |
| Remove the hero figure panel, not the tiles | The tiles link, carry footnotes and already form the page's scanning row. The panel was the duplicate |
| Lending tile leads with **Loans Outstanding** | A manager acts on what is still owed. The principal lent and the loan counts become its footnote — kept, demoted |
| Exact figures, no `compact` | `UGX 4.4M` conceals 4,354,000. The same abbreviation is what clipped `UGX 3.5M` against a card at 768. Phase 3's container-query sizing makes exact figures fit — measured at seven widths |
| The page names itself | The `h1` was the organisation's own name; the page identity was in the eyebrow above it. A manager knows which SACCO they work for. Title and supporting line swapped |
| Four tiles, never five | Five tiles orphan one at 1440 beside three tiles' worth of empty space. Both loan figures live in one tile instead |

**Not done, and why:** the hero still carries a full-bleed photograph. Shortening or removing it
would reclaim roughly a third of the first screen on a daily-use operational page, and the craft
floor's view of decorative heroes in Operate mode is unambiguous. It is also unambiguously a
**branding** decision, and the standing instruction is to preserve the existing identity. Recorded
as a proposal, not taken unilaterally.

## `/staff/admin`, `/staff/desk`, `/staff/loans-desk` — role desks

**Who and what:** a role opening its own desk, several times a day.

**UI-036, now that the chrome may be edited.** Two dashboard CSS modules styled panel titles by
tag (`h3`). Phase 2 moved `Panel` to `h2` to fix the heading order, which silently orphaned both
rules — so panel titles rendered at the component's 17px/650 where the chrome specifies 16px/700,
and `/staff/admin` showed **two panel-title sizes on one page**. The rules now match
`:is(h2, h3, h4)`, so the accessible structure and the visual design stop fighting, and a third
rule brings the panels that sat outside `[data-admin-panels]` into the same scale. Measured after:
one heading size across all four panels.

This is the general shape of the chrome problem: 104 lines of `:global()` descendant overrides
restating what components already say, coupled to tag names and DOM positions that any
accessibility fix breaks. Reducing it is the right next move and is **not** attempted here —
see Outstanding.

## `/profile`, `/reports`, `/staff/shares`, `/staff/members`, `/staff/loans`, `/statements`

Changed by the verification gate rather than by redesign; recorded in `PHASE-3-GATE.md`. Each was
a monetary figure that could not be read: clipped, painted over, or cut by the viewport.

## `/login`

**Assessed and deliberately unchanged.** MAJOR-02 is closed — the screen is on a solid surface,
meets its contrast floors, and is no longer a second visual language. Read against the craft floor
it still carries a tracked-uppercase kicker above its headline and four generic trust badges
("Your data is protected", "Your success is our priority"), which §16 would call generic
marketing-style descriptions. Both are **brand copy and brand composition** on the one screen the
public sees. Impeccable's own rule is to ask before replacing factual copy or claims. Recorded for
your decision.
