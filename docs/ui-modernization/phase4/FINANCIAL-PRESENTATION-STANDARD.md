# Financial presentation standard

A permanent release requirement for this repository, not a design preference. It exists because
three monetary figures reached the branch rendering wrong — `UGX 426,00` for 426,000 on a member's
own profile, `UGX 10,00` for 10,000 on the share price, `UGX 3.5M` cut to `UGX 3.5` — and in each
case the automated gate reported the page clean.

## The rule

A monetary figure must never:

- lose a leading or trailing digit
- be covered by an adjacent element
- extend invisibly beyond the viewport
- be clipped by a parent container
- be obscured by an opaque sibling
- be silently shortened with an ellipsis
- be rounded differently from the application's own rules
- be converted to misleading abbreviated notation
- lose a negative sign or other meaningful notation
- lose its currency context

## How the rule is kept

**`Money`'s default is the safe failure.** It wraps. A split figure — the currency above its
digits — is ugly and complete; a clipped figure is wrong and silent. **Do not add a global
`white-space: nowrap`.** That was tried, and it converted wraps into losses at three call sites
whose containers had no room.

**Where an unbroken figure matters, give the container room.** Layout yields to the figure, not
the other way round:

| Instead of | Do |
| --- | --- |
| a fixed `grid-cols-3` of figures | a wrapping row with a sensible minimum, so the third drops when it will not fit |
| three stat cards from `sm` | three from `lg`, two below, when the figure needs the width |
| a viewport-relative font size | a container-relative one, so the type follows the box it lives in |
| abbreviating to fit | showing the figure and sizing for it |

**A narrowly scoped `nowrap` is allowed only where it is justified and tested** — for example a
table cell inside a real horizontal scroller, where overflow is reachable rather than lost. It is
never applied to a shared component.

## How the rule is enforced

`scripts/ui-audit-money.mjs` measures **the text's ink** (`Range.getBoundingClientRect()`), not
the element's box: an element with `nowrap` keeps a tidy box while its text overflows, which is
how the earlier probe was structurally blind to the defect it existed to find. It tests for a
figure past the viewport, cut by a clipping ancestor, painted over by an opaque sibling, shortened
by an ellipsis, missing its sign, and disagreeing with a stated expected value — and it stops at
the first horizontally scrollable ancestor, because content you can scroll to is not lost.

`scripts/ui-audit-selftest.mjs` runs that same module against deliberately defective fixtures in
`scripts/fixtures/`, which the application never imports. **A probe is only evidence if it can go
red.** The suite currently holds 24 controls, every one of which has been seen to behave:

- 9 negative controls, one per defect class above, each of which the probe must catch
- 9 positive controls — including a figure that merely wraps, one reachable inside a scroller, one
  overlapped by a *transparent* sibling, and zero, small and fractional amounts — none of which it
  may flag
- 6 focus controls, four invisible rings that must be caught and two real ones that must be accepted

Run both before reporting any monetary result:

```bash
node scripts/ui-audit-selftest.mjs          # must print ALL CONTROLS BEHAVED AS REQUIRED
node scripts/ui-audit-money.mjs             # CRITICAL class must be 0
```

## Test values

Financial interfaces are exercised with the repository's synthetic seed, which contains zero
amounts, small amounts, ordinary transaction amounts, large balances, fractional amounts
(`UGX 0.02`, `UGX 2,503,333.31`), long member names and long transaction references, and several
adjacent figures in one row. Negative amounts appear as reversals. The fixtures add a clipped
negative to cover the sign case directly.

## What this standard does not yet cover

Stated so it is not mistaken for completeness:

- The money gate runs **17 of 83 routes** at five widths, and **2 of the 9 roles**.
- It does not render-compare a figure against the underlying database value; `data-money-expected`
  is honoured where present, which today is only in fixtures.
- It does not check print stylesheets or exported documents.
