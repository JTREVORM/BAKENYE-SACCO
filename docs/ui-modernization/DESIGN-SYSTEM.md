# BUD-SACCO design system

The standing reference for anyone building a screen in this product. It describes what **is** in
the code, not an aspiration: every token, class and file named here exists and can be checked.

**Established:** Phase 2, 2026-11-30 · **Source of truth:** `tailwind.config.ts` and
`src/app/globals.css` · **Primitives:** `src/components/ui/` and `src/components/layout/`

---

## 1. Identity and principles

This is a savings and credit cooperative's back office, and a member portal for the people whose
money it holds. It is **Operate**-mode software: the measure of a screen is whether a clerk with a
member waiting at the counter can finish the task, and whether a member can read their balance on a
cheap phone in daylight.

Five principles, in priority order. When they conflict, the earlier one wins.

1. **The figure is the content.** Money, member numbers and references are what people came for.
   They get the strongest type, tabular numerals and the most contrast on the screen. Chrome
   recedes.
2. **Say what happened, and what it costs to undo.** The confirmation step before recording a
   payment states the resulting balance and that a correction requires a reversal. That pattern is
   the product's best idea; extend it, never dilute it.
3. **Density is a service, not a compromise.** A ledger is meant to be dense. An accountant
   reconciling a month cannot do it six rows at a time.
4. **Legible in daylight, on a cheap phone, on a slow connection.** This sets the contrast floor,
   the touch targets and the asset budget — not a preference for a "clean" look.
5. **One system.** One button family, one card treatment, one radius scale, one type scale, one
   motion curve. A second way of doing something is a defect, not a variation.

### What this product is not

It is not a marketing page. There is no hero to win attention, nothing to persuade, no reason for
a full-bleed image or a scroll-driven reveal. A visitor is already a member or already signed in.

---

## 2. Design tokens

All tokens live in `tailwind.config.ts`. **Never write a raw hex in a component.** If a value is
missing, add a token.

### 2.1 Colour

61 colour tokens in named ramps. The ones you will reach for daily:

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Brand navy, interactive | `primary` | `#123a86` | Links, primary buttons, focus |
| Navigation / hero navy | `ink` | `#0a2148` | Sidebar, hero, chrome |
| Page | `background` | `#eef2f9` | The page beneath the cards |
| Card | `surface` | `#ffffff` | Every raised panel |
| Quiet tint | `surface-container-low` | `#f5f8fc` | Table headers, row hover |
| Body text | `on-surface` | `#111827` | 17.7:1 on a card |
| Supporting text | `on-surface-variant` | `#5a6782` | 5.68:1 on a card |
| Hairline | `outline-variant` | `#e3e9f3` | Dividers, table rules |
| **Control edge** | **`control-border`** | **`#78849d`** | **The visible boundary of a checkbox, radio or switch** |
| Money in | `tertiary` | `#0f7a4a` | Credits, deposits |
| Money out | `error` | `#c02a2a` | Debits, errors |
| Caution | `warning` | `#a35a00` | Arrears, pending |
| Gold | `secondary-container` / `secondary-fixed-dim` | `#f5c518` / `#e8b800` | Brand accent on navy only |

**Green means money in and red means money out. Neither is ever decorative.**

#### The opacity rule

> **Never apply an opacity modifier to a text colour token.**

`text-on-surface-variant` measures 5.68:1 on a card and passes. The same token at `/80` composites
to 3.70:1 and at `/70` to 3.01:1 — both fail WCAG 1.4.3. This was the single most widespread defect
found in Phase 1: it reached every input placeholder in the product through one shared class.

White on the navy chrome is the exception, and the only one. It has the headroom: the 33 sites
using `text-white/50` … `/85` and `text-secondary-fixed-dim/80` measure between **4.93:1 and
9.19:1** against the `ink-gradient` stops. Below `/50` even white fails. The thinnest of them,
`text-white/50` on the `Hero` middots, sits over a photograph whose overlay lightens to `ink/25`,
so it is not guaranteed there — treat it as the floor, not a licence.

Anywhere else, if you are reaching for an opacity modifier on text, you want a different token.

### 2.2 Typography

One scale, nine roles, in `fontSize`. Each carries its own line-height, tracking and weight.

| Role | Size / line | Use |
| --- | --- | --- |
| `display-currency` | 30 / 36, 700 | The one figure a screen is about |
| `headline-lg` | 26 / 32, 700 | Page title (desktop) |
| `headline-lg-mobile` | 21 / 28, 700 | Page title (mobile) |
| `title-md` | 17 / 24, 650 | Panel and section headings |
| `button-text` | 15 / 22, 600 | Buttons, nav labels |
| `body-lg` | 15 / 24, 400 | Form values, prose |
| `body-md` | 14 / 21, 400 | Default body, table values |
| `label-md` | 12 / 16, 600 | Form labels, metadata |
| `label-sm` | 11 / 15, 650 | Dense table chrome |

**Rules**

- **11px is the floor.** Nothing a person must read goes below it. Phase 2 raised ten sites that
  were at 10 and 10.5px.
- **Prefer the scale to an arbitrary value.** `text-[13px]` is how a nine-role scale became 52
  distinct rendered sizes. Phase 2 did not finish this sweep — see §9.
- **Money is `.tabular`** (`font-variant-numeric: tabular-nums`) so columns of figures align.
- **Never set a global `word-break`.** Long identifiers get intentional treatment — `break-all` on
  a reference in a detail view, `truncate` in a dense row — chosen per element.

### 2.3 Heading hierarchy

| Level | Rendered by |
| --- | --- |
| `h1` | `PageTitle`, `Hero` — **exactly one per page** |
| `h2` | `Panel`, `EmptyState`, `ErrorState` (default) |
| `h3` / `h4` | The same components, via `headingLevel`, when genuinely nested |

Before Phase 2 no component rendered an `h2` at all, so 26 of 76 routes went `h1 → h3` and two went
`h1 → h4`. The level is now a prop with a sensible default rather than a hard-coded tag.

**A row label is not a heading.** A ledger row's type ("Monthly Savings") is a label; as a heading
it put twenty identical entries into the outline.

### 2.4 Spacing, radius, elevation

- **Spacing:** `unit` 4px, `gutter` 20px, container margins 16 (mobile) / 32 (desktop).
- **Controls:** `touch-target-min` 44px — the height of every text input and the floor for anything
  a finger hits. `touch-target-primary` 52px. `control-sm` 36px for dense table chrome only.
- **Icons:** `icon-sm` 16, `icon-md` 20, `icon-lg` 24.
- **Radius:** `DEFAULT` 8px, `lg` 12, `xl` 16, `2xl` 22, `3xl` 28, `full` for single-line controls.
- **Elevation:** `shadow-card` / `shadow-neu` and their `-hover`, `-sm`, `-lg`, `-inset` variants.
  Every raised shadow is a hairline ring plus a 1px contact shadow plus a wide ambient one, lit
  from the top-left. **A zero-offset coloured halo is decoration, not depth.**

### 2.5 Motion

| Token | Value | Use |
| --- | --- | --- |
| `duration-fast` | 120ms | Colour or shadow answering the pointer |
| `duration-base` | 160ms | A panel or dialog arriving |
| `duration-slow` | 240ms | Something the eye must follow |
| `ease-standard` | `cubic-bezier(0.16, 1, 0.3, 1)` | The one curve |

Three keyframes exist: `slide-up`, `fade-in`, `skeleton-pulse`. That is the whole motion budget and
it should stay that way.

**Name the property.** `transition-colors`, not `transition-all`.

**Reduced motion** stops things that travel and keeps things that respond. `globals.css` pins
transforms and keeps colour, shadow and opacity transitioning at 100ms. A blanket
`transition-duration: 0.01ms !important` on `*` is wrong: it deletes the feedback that tells
someone their click registered.

---

## 3. Component standards

### Controls

Every text control shares `CONTROL_BASE` in `src/components/ui/form.tsx`: a recessed well
(`shadow-neu-inset`), no border, 44px tall, a `focus:ring-2 focus:ring-primary/40` ring, and
`placeholder:text-on-surface-variant` **at full strength**.

| State | Treatment |
| --- | --- |
| Default | Recessed well on `surface-container` |
| Focus | 2px primary ring — the one place brand navy appears on a control |
| Invalid | `ring-2 ring-error/60`, plus `aria-invalid` and the error text associated |
| Disabled | `surface-container-high`, muted text, shallower inset |

**Checkboxes and radios** take `border-control-border` (3.76:1), never `border-outline` (2.94:1).

### `Field` owns the accessible description

`Field` renders the label, the hint and the error, and **publishes their ids through context** so
`Input`, `Textarea`, `Select` and `MoneyInput` wire `aria-describedby` and `aria-invalid`
themselves. Callers do not have to remember. Before Phase 2 only `Input` did it, and only for the
error — so 111 hints and the errors on every `Select` and `Textarea` were never announced.

If you add a control, read the context. Do not re-solve this per form.

### Containers

- **`Panel`** is the default container for a named block: a titled header rule, a hairline divider,
  an optional action. It renders an `h2` by default.
- **Cards do not nest.** A bordered card inside a bordered card is always wrong; the inner one
  becomes a plain region.
- **No bar down one side of a rounded box.** Not as a border, an inset shadow or a pseudo-element,
  in any colour or state. Use a full hairline, a background tint, or a leading icon. Phase 2
  removed three.

### States

`EmptyState`, `ErrorState`, `Alert` and six skeleton variants in `src/components/ui/states.tsx`.
These are well adopted — `Alert` 147 uses, `EmptyState` 87 — and a hand-rolled empty state is a
defect. An empty state says what would be here and what to do; it never describes a layout that
does not exist.

### Financial presentation

| Thing | Convention |
| --- | --- |
| Currency | `Money` / `formatUGX`. `UGX` precedes the figure |
| Precision | **Whole shillings where the value is whole; cents shown only when the stored value has them.** Do not round for display — see §6 |
| Alignment | Right-aligned in tables, `.tabular` always |
| Direction | Green `tertiary` in, red `error` out — **and a word or sign as well, never colour alone** |
| References | `.tabular`, `break-all` in detail views, `truncate` in dense rows |
| Status | The badges in `src/components/ui/status.tsx`, never an ad-hoc pill |
| Reversal | Struck-through amount plus an amber badge. A reversal is a first-class state, never a deleted row |

---

## 4. Accessibility requirements

Target: **WCAG 2.2 Level AA**.

| Requirement | Rule here |
| --- | --- |
| 1.4.3 Contrast | 4.5:1 body and placeholder, 3:1 large text. Verify with the token table, not by eye |
| 1.4.11 Non-text | 3:1 for a control's visible boundary — hence `control-border` |
| 1.4.4 Resize | Zoom is **not** locked: `maximumScale: 5`. Never reinstate `user-scalable=no` |
| 1.3.1 Structure | One `h1`, no skipped levels; `headingLevel` where nesting is real |
| 3.3.2 Labels | Every control has a visible label or an `sr-only` one. A placeholder is not a label |
| 2.5.8 Target size | 24px minimum, 44px the working floor. A control inside a `<label>` inherits the label's area |
| 2.4.7 Focus | Global `:focus-visible` ring in `globals.css`. Never remove it |
| 1.4.1 Colour | Never colour alone. A debit carries a sign or a word as well |
| 2.3.3 Motion | Reduced motion stops travel, keeps feedback |

**An automated pass is not compliance.** The scanners here check contrast arithmetic, labels,
heading order and target boxes. They do not check whether a label is *meaningful* or whether a flow
can be completed by keyboard. Say what was measured.

---

## 5. Responsive rules

Baseline widths: **1440 (desktop), 834 (tablet), 390 (mobile)**, plus **320** as the narrow floor.

- Mobile-first. `sm:` 640, `md:` 768, `lg:` 1024, `xl:` 1280.
- **No horizontal page overflow at any width.** This is currently true on all 76 routes and is a
  regression gate, not an aspiration.
- Tables become cards below `md`. The member register is the reference implementation.
- `ScrollRow` for anything that must scroll sideways; it ships its own affordance and hint.
- Icons never shrink: `.material-symbols-outlined` carries `flex-shrink: 0`.

---

## 6. Prohibited

Each of these was found in this codebase or is banned by the design review that shaped this phase.

| Pattern | Why |
| --- | --- |
| Opacity modifier on a text token | Fails contrast. §2.1 |
| Raw hex in a component | There is a token, or there should be |
| A bar down one side of a rounded box | Not in the vocabulary; use a border, tint or icon |
| Kicker / eyebrow above a heading | A label propping up a heading. Let the heading name the page |
| Nested cards | Pick the container that carries meaning |
| Zero-offset coloured glow | Decoration posing as depth |
| `transition-all` | Animates layout properties by accident |
| Hard-coded `h3` in a shared component | Produced 26 broken outlines |
| Heading per data row | Twenty identical headings is not an outline |
| Rounding money for display | **Explicitly forbidden.** Fractional amounts come from loan instalment arithmetic (MAJOR-01). Hiding them would make a total disagree with its own rows |
| A second design system | Extend this one |
| Marketing voice inside the app | The member already signed in |

---

## 7. For the next phase

1. **Read [`ISSUE-REGISTER.md`](ISSUE-REGISTER.md) first.** It carries every known defect with its
   root cause, and says which phase owns it.
2. **Prefer the shared component.** A fix in `form.tsx` reached 223 call sites in Phase 2; the same
   fix applied per screen would still be running.
3. **Measure, do not assume.** Every number in this document came from a run against the local
   stack. Two Phase 1 metrics were dominated by artefacts and had to be triaged before use; one
   Phase 2 change was reverted after its own measurement showed it made the repository's audit
   worse.
4. **Run the gates:** `npm run typecheck`, `lint`, `build`, `test:money`, `test:phone`, then
   `CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/responsive-check.mjs http://127.0.0.1:3000`
   (expects **45/45**) and `node scripts/ui-audit-capture.mjs shots`.
5. **Never use real member data.** `supabase/seed.sql` against a throwaway local database.
6. **Protected boundaries are in [`../../CLAUDE.md`](../../CLAUDE.md).** Markup is yours; what a
   screen submits, computes, authorizes or records is not.
