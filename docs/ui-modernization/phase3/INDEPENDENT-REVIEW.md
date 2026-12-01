# Phase 3 — independent adversarial review, and what it found

An independent reviewer was commissioned with an adversarial brief: assume the implementer is
overconfident, assume their instruments may be measuring the wrong thing, verify every claim.

**It returned a verdict of FAIL, and it was right.** This file records what it found, what I
verified myself, and what I changed. Nothing here is softened.

## The three defects it found — all caused by a decision I made

I gave `Money` a blanket `whitespace-nowrap` to stop the currency detaching from its digits.
That was correct in intent and wrong in execution: I applied it globally **without** giving the
containers room at every call site. Three callers stopped wrapping and started overflowing.

| # | Severity | What a user saw |
| --- | --- | --- |
| F1 | **CRITICAL** | `/profile` and `/reports` at 320px: a member's own savings rendered **`UGX 426,00`** — the real figure is UGX 426,000. The next tile in the row is opaque and later in paint order, so it simply painted over the final digit. Readable as 42,600, an order of magnitude out, with nothing on screen saying it was truncated |
| F2 | **CRITICAL** | `/staff/shares` at 768–810px: the share price rendered **`UGX 10,00`** — the last zero fell outside the viewport and was never drawn. The page does not scroll horizontally, so it was simply gone |
| F3 | MAJOR | `/staff` at 320px: a hero figure ran 43px outside its panel, over the photograph, with its chevron pushed onto the line below |

I verified all three myself before acting. On `/profile` at 320: ink 92px inside a 61px box,
18px past the parent. On `/staff/shares` at 768: ink 172px in an 89px box, **18px past the
viewport edge**. I opened the screenshots and read `UGX 10,00` with my own eyes.

### Why my own money probe passed all three

This is the part worth keeping. The probe compared `el.getBoundingClientRect()` — the element's
**box** — against clipping ancestors. An element with `white-space: nowrap` keeps a box that sits
neatly inside its parent while the *text* overflows it. The probe was structurally incapable of
seeing the defect it existed to find, and it reported those exact routes and widths as clean:

```
staff  @768 /staff/shares    4 amounts  ok
member @320 /profile         1 amounts  ok
member @320 /reports         1 amounts  ok
```

And F1 involved no `overflow` property at all — the digit was covered by an opaque sibling.
No geometry walk over clipping ancestors can see that.

### And why looking did not catch them either

The honest answer is in my own "what I actually looked at" list: `/profile` was examined at 390
and 834, never 320. `/staff/shares` at 834, never 768. `/staff` was never examined at 320. **The
eye-examination stopped one width short of each defect, on every route where one occurred.**

## The fourth finding: a probe that passed an invisible focus ring

`hasRing` asked whether an outline *existed*:

```js
(s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || /inset|rgb/.test(s.boxShadow || '')
```

`outline: 2px solid transparent` satisfies the first clause. A computed `box-shadow` that
serialises to `rgba(0, 0, 0, 0) 0px 0px 0px 0px` satisfies the second, because the string
contains `rgb`. The reviewer demonstrated it on the product: the staff global search computed to
`outline: solid 2px rgba(0, 0, 0, 0)`, and its focused and unfocused screenshots were
**pixel-identical**.

That is the identical mistake this phase wrote a long comment about in `globals.css` — "whether
the outline can be SEEN is a different question" — committed inside the probe that was supposed
to be asking it.

## What I changed in response

| Change | Why |
| --- | --- |
| **Removed the blanket `whitespace-nowrap` from `Money`** | The default must be the safe failure. A split figure is ugly; a lost digit is wrong |
| Removed it from `HeroFigures`, `/staff/shares`, the `/staff` table cell and `AccountCards` | Each had no room; none was verified before it was added |
| `/profile` and `/reports` tile grids → wrapping rows | Three fixed columns give a figure 61px at 320px; `UGX 426,000` needs 92px |
| Money probe now measures **`Range.getBoundingClientRect()`** — the text's ink | The element box was the wrong thing to measure |
| Money probe now tests **occlusion** via `elementFromPoint` | Loss does not require an `overflow` property |
| Money probe now tests **past the viewport**, after first checking for a scrollable ancestor | A statement's cells sit past the edge and are perfectly reachable |
| `hasRing` now reads **alpha** and rejects transparent outlines and shadows | It was passing invisible indicators |
| The keyboard probe now **names** the ringless controls | A bare count says something is wrong and not what |
| `globals.css` gives form controls a real focus outline in `@layer components` | `@tailwindcss/forms` sets a transparent outline on `:focus` and relies on a ring that the project's custom `shadow-neu-*` values overwrite |

## Result after the fixes, re-measured

- **Zero clipped figures** across 85 page loads, 8 routes per audience, 5 widths.
- The three defects are gone at every width I tested, including the ones that triggered them:
  `/profile` at 320/345/360/390/768/834, `/reports` at 320/360/390/768, `/staff/shares` at
  640/768/800/834/900/1024/1440 — all clean.
- Keyboard traversal: **0 controls without a visible ring**, and verified by screenshot
  comparison that a focused search field is no longer pixel-identical to an unfocused one.
- All gates re-run: typecheck, lint, build clean; money 23/23; phone 36/36; responsive 45/45;
  functional 24/24; pixel-sampled contrast 0 failures.

## What remains, stated plainly

Figures now **wrap** rather than being clipped — the currency can sit above its digits in a narrow
box, on roughly fourteen element groups. That is the pre-existing behaviour restored, not a new
regression, and it is the deliberate trade: every digit is present.

I did **not** go on to add `whitespace-nowrap` back at the sites where it would now be provably
safe, such as cells inside a real horizontal scroller. The reason is the finding above. Adding it
late, with a small remaining verification budget, is precisely the mistake that produced F1–F3.
It is a tidy follow-up for a phase that can measure it properly.

## What the reviewer could not break

Recorded because a review is only useful if its negative results are reported too. It verified by
sha256 that every protected file is byte-identical to the baseline; re-ran all static gates;
swept KPI cards across 8 routes × 21 widths × 6 roles and found **zero** overflows; confirmed the
gold rail focus ring at 7.14–9.74:1 with no leak onto light surfaces; confirmed both drawers open,
close on Escape and restore focus; confirmed no hero information was lost and nothing was lost
from the sidebar plaque; confirmed all nine roles sign in to the correct route, a member cannot
reach a staff route, and sign-out ends the session. It also retracted one of its own readings —
it had mistaken the staff header's submit-on-Enter global search for a broken member search.
