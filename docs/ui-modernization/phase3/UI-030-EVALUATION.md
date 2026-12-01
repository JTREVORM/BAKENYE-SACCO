# UI-030 — The app shell scrolls an inner pane, not the document

**Status: evaluated, not changed. Classified MAJOR. Your decision.**

Phase 3 authorized evaluating this. The governance classifies a change that "requires
architectural changes" as MAJOR, and this is one, so it is written up rather than done.

## What is actually true, measured today at 390×844

| Route | Document | Largest inner scroller |
| --- | --- | --- |
| `/staff/admin` | 844 / 844 — **does not scroll** | 4,570 / 779 |
| `/staff` | 844 / 844 — **does not scroll** | 5,870 / 779 |
| `/staff/members` | 844 / 844 — **does not scroll** | 2,158 / 779 |
| `/staff/transactions` | 844 / 844 — **does not scroll** | 2,145 / 779 |

Both shells are `h-[100dvh] overflow-hidden` wrapping `min-h-0 flex-1 overflow-y-auto`. The
Phase 1 finding is confirmed, not merely repeated: the document never scrolls on any
authenticated route.

## What it costs

1. **Android Chrome never collapses its URL bar.** That behaviour is driven by *document*
   scroll. A member on a small phone permanently loses roughly 10% of their screen — on a 844px
   viewport, about 80px, which is more than the top app bar.
2. **Full-page screenshots capture one viewport.** This bit the audit itself: 225 of Phase 1's
   228 captures were viewport-height rather than full-page, and the limitation had to be
   recorded rather than fixed.
3. **Some print paths see only the visible pane**, which matters for a SACCO that prints
   statements.

## What it buys

Not nothing, and the original author's reasoning is visible in the code:

- The rail and the command bar stay put while the register scrolls, which is the behaviour a
  cashier working a queue expects from a desktop application.
- The `ScrollArea` pager can be anchored to the corner of the viewport instead of travelling
  with the content.
- The mobile drawer is a `<dialog>` over a page that cannot scroll behind it, so no
  scroll-locking hack is needed.

## Why it is MAJOR and not a styling fix

It is not one declaration. Moving to document scroll means:

- `StaffShell` and `MemberShell` stop being `100dvh` frames, which changes the layout contract
  every route is written against.
- `ScrollArea`'s edge pager loses the element it measures; `useScrollEdges` would need a
  window-scroll path.
- `TopAppBar` is `fixed` and `md:hidden`; the member layout's `safe-pt`/`safe-pb` offsets exist
  because of that, and all of them would need revisiting.
- The drawer would need real scroll locking.
- The desktop rail would need `position: sticky` and its own scroll container to keep its
  current behaviour.

That is a reach across every authenticated route, and it is exactly the class the governance
reserves for approval.

## Recommendation

**Do it, but as its own authorized phase, not folded into a visual one.** The Android URL-bar
cost is paid by every member on every screen, every day, and it is the single largest piece of
screen the product gives away. But it is a change to the shell's load-bearing structure and it
deserves its own baseline, its own regression pass across all 76 routes, and its own rollback
point — not a paragraph inside a phase about visual identity.

If you would rather not spend a phase on it, the partial mitigation is to make `<main>` the
scroller on **mobile only** (`overflow-y: auto` above `md`, document scroll below), which buys
the URL-bar behaviour where it matters most and leaves the desktop composition untouched. That
is smaller, but it is still a shell change and still wants your approval.
