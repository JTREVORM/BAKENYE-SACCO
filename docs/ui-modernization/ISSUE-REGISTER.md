# UI/UX modernization — issue register

Every defect found in the Phase 1 audit, with a stable identifier. Nothing is removed from this
file; an issue that is fixed gets its status changed and the phase that fixed it recorded.

**Opened:** 2026-11-30 (Phase 1) · **Baseline commit:** `a5b645b` · **Branch:** `ui-modernization`

## How to read this

| Field | Meaning |
| --- | --- |
| **ID** | Permanent. `UI-nnn` interface defect · `INF-nnn` audit infrastructure · `DOC-nnn` documentation |
| **Severity** | The governance taxonomy: MINOR / MAJOR / CRITICAL |
| **Priority** | Impeccable's P0–P3: P0 blocks a task · P1 significant difficulty or a WCAG AA violation · P2 annoyance with a workaround · P3 polish |
| **Evidence** | How it was established. "rendered" means a real browser against the local stack; "source" means read in the code; "computed" means arithmetic on committed values |
| **Phase** | Where the fix belongs. Nothing here is fixed in Phase 1 except the `INF-` items |

No issue in this register was fixed during Phase 1 other than the three `INF-` items, which are
audit infrastructure and therefore inside the authorized scope.

**Severity summary:** 0 CRITICAL · **2 MAJOR** (MAJOR-01 deferred, MAJOR-02 new) · 38 MINOR · 3 INF · 1 DOC

Phase 2 introduced two MAJOR defects of its own (UI-034, UI-035). An independent review found
both; both are fixed, and the review's full findings are logged at the end of this file.

No CRITICAL issue was found, and three candidates that looked critical were each investigated and
disproved — see *Checked and found not to be defects* at the end of this file. One MAJOR item
(**MAJOR-01**) requires approval before any implementation phase begins.

---

## Index

| ID | Severity | P | Issue | Phase |
| --- | --- | --- | --- | --- |
| [MAJOR-01](#major-01--sub-shilling-amounts-are-stored-and-displayed-in-a-currency-with-no-subunit) | **MAJOR** | P1 | Sub-shilling amounts from loan-instalment arithmetic | **Approval needed** |
| [UI-001](#ui-001--field-hint-text-is-never-announced-and-select--textarea--moneyinput-never-associate-their-error-text) | MINOR | P1 | `Field` hint/error never associated with its control | 2 |
| [UI-018](#ui-018--every-input-placeholder-in-the-product-fails-text-contrast-and-19-other-translucent-texts-with-it) | MINOR | P1 | Every input placeholder fails contrast (2.83–3.39:1) | 2 |
| [UI-020](#ui-020--26-routes-skip-a-heading-level-from-a-single-cause) | MINOR | P1 | 26 routes skip a heading level | 2 |
| [UI-002](#ui-002--2051-text-contrast-on-the-selected-loan-term-chip) | MINOR | P1 | 2.05:1 contrast on the loan-term chip | 2 |
| [UI-006](#ui-006--the-signed-out-experience-runs-on-a-second-undeclared-palette) | MINOR | P1 | Signed-out screens on a second, undeclared palette | 2 |
| [UI-023](#ui-023--the-install-sheet-covers-the-members-dashboard-and-can-destroy-work-in-progress) | MINOR | P1 | Install sheet covers the dashboard; destroys work in progress | 3 |
| [UI-003](#ui-003--checkbox-borders-fall-below-the-31-non-text-contrast-floor) | MINOR | P2 | Checkbox border 2.94:1 | 2 |
| [UI-019](#ui-019--checkboxes-are-20×20px-below-the-wcag-258-minimum) | MINOR | P2 | Checkbox target 20×20px | 2 |
| [UI-021](#ui-021--twelve-member-portal-routes-render-two-h1s) | MINOR | P2 | Two `<h1>`s on 12 member routes | 2 |
| [UI-026](#ui-026--seven-search-inputs-have-no-accessible-label) | MINOR | P2 | 7 unlabelled search inputs | 2 |
| [UI-022](#ui-022--the-money-field-gives-no-feedback-so-an-invalid-amount-is-caught-two-steps-too-late) | MINOR | P2 | Money field gives no validation feedback | 2 |
| [UI-004](#ui-004--the-reduced-motion-rule-removes-feedback-instead-of-reducing-motion) | MINOR | P2 | Reduced-motion rule deletes state feedback | 5 |
| [UI-007](#ui-007--a-local-card-shadows-the-design-system-card-which-nothing-imports) | MINOR | P2 | Local `Card` shadows the design-system one | 2 |
| [UI-014](#ui-014--the-icon-font-is-a-cross-origin-render-blocking-request-and-icons-are-invisible-until-it-lands) | MINOR | P2 | Icon font cross-origin; glyph names print on failure | 4 |
| [UI-017](#ui-017--the-sign-in-help-page-is-reachable-by-no-link) | MINOR | P2 | `/help` reachable by no link | 2/3 |
| [UI-024](#ui-024--the-ledger-page-is-less-capable-than-its-own-dashboard-widget) | MINOR | P2 | Ledger page weaker than its own dashboard widget | 3 |
| [UI-025](#ui-025--the-cashiers-highest-frequency-flow-costs-six-interactions-and-starts-on-the-wrong-control) | MINOR | P2 | Collect-savings flow: wrong focus, hidden action, false empty state | 3 |
| [UI-030](#ui-030--the-app-shell-scrolls-an-inner-pane-not-the-document) | MINOR | P2 | Shell scrolls an inner pane, not the document | 3 |
| [UI-031](#ui-031--a-page-advertises-an-access-path-its-own-layout-makes-unreachable) | MINOR | P3 | Guard advertises access its layout blocks (fails closed) | Approval |
| [UI-005](#ui-005--disclosure-chevron-below-the-non-text-contrast-floor) | MINOR | P3 | Chevron icon 2.94:1 | 2 |
| [UI-008](#ui-008--five-exported-primitives-nothing-uses) | MINOR | P3 | 5 dead design-system exports | 2 |
| [UI-009](#ui-009--darkmode-class-is-declared-and-dark-mode-does-not-exist) | MINOR | P3 | `darkMode` declared, absent | 2 |
| [UI-010](#ui-010--the-token-file-documents-an-accent-token-that-does-not-exist) | MINOR | P3 | Config documents a nonexistent `accent` token | 2 |
| [UI-011](#ui-011--accent-border-on-a-rounded-card) | MINOR | P3 | Accent border on a rounded card | 2 |
| [UI-012](#ui-012--side-tab-accent-border-on-the-member-register) | MINOR | P3 | Side-tab border on the member register | 2 |
| [UI-013](#ui-013--three-css-modules-are-named-after-components-that-do-not-exist) | MINOR | P3 | CSS modules named for nonexistent components | 2 |
| [UI-015](#ui-015--transition-all) | MINOR | P3 | `transition-all` ×2 | 2 |
| [UI-016](#ui-016--an-installed-tailwind-plugin-used-once) | MINOR | P3 | Container-queries plugin used once | 2 |
| [UI-027](#ui-027--52-distinct-rendered-font-sizes-five-of-them-below-12px) | MINOR | P3 | 52 rendered font sizes, 5 below 12px | 2 |
| [UI-028](#ui-028--decorative-glow-and-nested-cards-on-the-sign-in-screen) | MINOR | P3 | Glow and nested cards on sign-in | 2 |
| [UI-029](#ui-029--the-sidebars-gold-rail-marker-and-the-kicker-above-heading-pattern) | MINOR | P3 | Sidebar rail marker and kicker pattern — decide, don't reflex-remove | 2 |
| [INF-001](#inf-001--responsive-checkmjs-could-not-run-in-a-container--fixed-in-phase-1) | INF | P2 | Responsive audit could not run — **FIXED** | 1 |
| [INF-002](#inf-002--gitignore-discarded-the-phase-1-evidence-directory--fixed-in-phase-1) | INF | P1 | `.gitignore` discarded the evidence — **FIXED** | 1 |
| [INF-003](#inf-003--stale-default-browser-paths-in-the-documentation-tooling--not-fixed-outside-scope) | INF | P3 | Stale browser paths in docs tooling — not fixed | — |
| [DOC-001](#doc-001--docsresponsivemd-pass-count-is-stale-and-now-demonstrably-so) | DOC | P3 | `RESPONSIVE.md` pass count stale | 2 |

---

## Phase 2 resolution log — 2026-11-30

What Phase 2 actually changed, and what it deliberately did not. Nothing here was closed on
inspection alone; each was re-measured against the running application afterwards.

### Resolved

| ID | Fix | Where |
| --- | --- | --- |
| UI-001 | `Field` publishes its hint and error ids through React context; `Input`, `Textarea`, `Select` and `MoneyInput` read them and set `aria-describedby` and `aria-invalid` themselves | `ui/form.tsx` |
| UI-002 | The selected loan-term chip pairs `on-tertiary-container` with `tertiary-fixed` (6.76:1) instead of `tertiary-container` (2.05:1) | `(member)/loans/page.tsx` |
| UI-003 | New `control-border` token `#78849d` — 3.76:1 on `surface`, 3.35:1 on `background` — applied to **10** checkbox and radio sites, not the 3 Phase 1 found | `tailwind.config.ts` + 7 files |
| UI-004 | Reduced motion now pins transforms and keeps colour, shadow and opacity transitioning at 100ms, instead of deleting every transition in the product | `globals.css` |
| UI-005 | The disclosure chevron takes `on-surface-variant` (5.68:1) in place of `outline` (2.94:1) | `ui/primitives.tsx` |
| UI-007 | The member profile page adopts `Panel`; both the local `Card` and the unused exported one are gone | `(member)/profile/page.tsx`, `ui/primitives.tsx` |
| UI-008 | `SignedMoney`, `SectionHeader`, `DetailRow`, `Toolbar`, `RadioCard` deleted — 164 lines | `ui/primitives.tsx`, `ui/form.tsx` |
| UI-009 | `darkMode: 'class'` removed, with the reasoning recorded where it stood | `tailwind.config.ts` |
| UI-010 | The header comment no longer claims an `accent` token; it names the `secondary*` ramp and states the opacity rule | `tailwind.config.ts` |
| UI-011 | The gold top bar is gone from the recovery card, and its six raw hexes are tokens | `auth/RecoverySupport.tsx` |
| UI-012 | The member-register notice takes a full hairline and a leading icon in place of the left bar and its raw hex | `staff/reports/members/page.tsx` |
| UI-015 | Both `transition-all` declarations name their properties and use the new duration tokens | `LoanWizard.tsx` |
| UI-018 | `CONTROL_BASE` carries `placeholder:text-on-surface-variant` at full strength, and the opacity modifier is gone from **18** further text sites. Three white-on-navy values below the floor (`/40`, `/45`) were also raised | `ui/form.tsx` + 15 files |
| UI-020 | `Panel`, `EmptyState` and `ErrorState` take `headingLevel`, defaulting to 2. A ledger row's type label is a `p`, not an `h4` | `ui/primitives.tsx`, `ui/states.tsx`, `member/TransactionRow.tsx` |
| UI-021 | The brand in the top bar is a `p`; the page's `h1` is the page's own | `layout/TopAppBar.tsx` |
| UI-026 | The staff global search gains an `sr-only` label; the member picker gains an `aria-label` | `layout/StaffShell.tsx`, `forms/MemberPicker.tsx` |
| UI-029 | The sidebar's gold rail bar is gone. The active item is now a stronger tint with a full inset ring, so it survives the sunlight the bar was added for | `layout/Sidebar.tsx` |

### Resolved, and larger than Phase 1 recorded

| ID | What Phase 1 said | What Phase 2 found |
| --- | --- | --- |
| UI-003 | 3 checkbox sites | **11**. Phase 1's grep pattern missed eight |
| UI-027 | "52 rendered font sizes" | Ten sites below the 11px floor were raised (10px and 10.5px badges and straplines). **The arbitrary-value sweep is not finished** — see below |

### Deliberately not done

| ID | Why |
| --- | --- |
| **UI-006** | **Escalated to MAJOR-02.** Phase 1 recorded "~20 raw hexes in `AuthShell`". The real figure is **57 in `login.module.css` alone**, 21 more in `AuthShell`. That is not a token swap; it is the glassmorphic sign-in scene's entire visual language, and whether the signed-out experience keeps a separate language is a decision for the client, not a refactor. The small, self-contained part — `RecoverySupport` — was done (UI-011) |
| UI-014 | Phase 4. A CSS-only mitigation was attempted and **reverted** — see below |
| UI-016 | Container-queries plugin: adopt-or-drop is a decision, not a defect |
| UI-017, UI-023, UI-024, UI-025, UI-030 | Phase 3 — information architecture and flows |
| UI-013 | CSS-module renaming touches `StaffShell`'s imports for no user-visible gain; better folded into Phase 3's shell work |
| UI-019 | **Re-measure before acting.** Both checkboxes sit inside a `<label>` that wraps the whole row, so the activation target is the row, not the 20px box. Phase 1's probe measured the `input` element only. The contrast half (UI-003) was real and is fixed; the target-size half may be a false positive |
| UI-022 | The brief forbids altering component validation. Mirroring the server's `min`/`max` client-side is a validation change and needs its own authorization |
| UI-028 | The login scene again — folded into MAJOR-02 |
| UI-031 | Authorization logic; needs approval |
| MAJOR-01 | Deferred by instruction to a financial-correctness workstream. **No display-only rounding was added**, as instructed |

### Reverted during verification

A CSS-only mitigation for UI-014 — holding `.material-symbols-outlined` to a 1em box with
`overflow: hidden` so a leaked glyph name could not overlap its neighbours — was implemented, then
**backed out after measurement**. A glyph's line box is about 1.1em tall, so the rule turned every
icon in the product into a clipping container. A pixel comparison confirmed no ink was lost, but
the repository's own responsive audit fell from **45/45 to 9/45** on 110 icon spans. Permanently
reddening the project's quality signal to mitigate a rare third-party failure is a bad trade, and
the real fix (self-hosting the subset) belongs to Phase 4.

What was kept from that attempt is `flex-shrink: 0` on the icon class, which fixed a real defect
found on the way: icons used as flex children were being compressed below their own width in tight
rows — 16px glyphs squeezed into 14px on the membership-fees tiles.

### New in Phase 2

| ID | Severity | Issue |
| --- | --- | --- |
| **MAJOR-02** | **MAJOR** | The signed-out experience is a second visual language, not merely untokenised: 78 raw hex values across `login.module.css` and `AuthShell.tsx`, built on glassmorphism, zero-offset glows and fluid `clamp()` type that the application interior uses nowhere. Re-tokenising it means deciding whether that language stays. **Needs a decision before Phase 3.** |
| UI-032 | MINOR | Icons were compressed below their own width as flex children in tight rows. **Fixed** in Phase 2 (`flex-shrink: 0`) |
| UI-033 | MINOR | Ten text sites rendered below the 11px floor, including notification count badges at 10px. **Fixed** in Phase 2 |

---

## MAJOR

### MAJOR-01 — Sub-shilling amounts are stored and displayed in a currency with no subunit

| | |
| --- | --- |
| **Severity** | **MAJOR** · **Priority** P1 |
| **Routes** | `/staff`, `/staff/finance`, `/staff/transactions`, `/transactions`, every total |
| **Files** | Loan instalment arithmetic in `supabase/migrations/**` (`quote_loan()` and the repayment schedule) — **protected layer** |
| **Evidence** | queried against the seeded database |
| **Phase** | **Requires approval before any phase touches it** |

The product shows `UGX 104,568,166.69` as total SACCO funds, `UGX 54,553,166.69` as Cash at Hand,
and carries a `UGX 0.02` loan repayment in the ledger. The Ugandan shilling has no circulating
subunit. Every money column is `numeric(16,2)`.

**Root cause, established by query rather than assumed:**

| Transaction type | Rows | With a fractional amount |
| --- | --- | --- |
| `loan_repayment` | 14 | **14** |
| `monthly_savings` | 90 | 0 |
| `fee` | 14 | 0 |
| `share_purchase` | 9 | 0 |
| everything else | 16 | 0 |

**Only computed loan instalments carry fractions.** The values are `76,666.67` and `88,333.33` —
equal instalments of a divided principal — with `UGX 0.02` as the final rounding remainder on loan
`LN261130008`. **No user-entered amount is fractional anywhere in the database.**

This originates in instalment arithmetic in the protected database layer, not in the interface.
(The design review attributed it to `MoneyInput`'s two-decimal handling; the table above is why
that is incorrect.)

**Why it needs your approval.** The correct fix changes how loan instalments are rounded and how
the remainder is carried — a financial calculation, explicitly protected by the governance. A
cosmetic UI fix would *hide* a ledger whose displayed total does not equal the sum of its displayed
rows, which is worse than the symptom.

**Options:**

1. **Do nothing.** The arithmetic is correct; only the presentation is unidiomatic. Lowest risk.
2. **Presentation only** (Phase 2, UI scope): round displayed totals to whole shillings, keep
   stored precision. Cheap — but a total may then differ from the sum of its visible rows by a
   shilling. In a financial product that is a support call. **Not recommended alone.**
3. **Round at the schedule** (protected layer, needs approval): generate instalments in whole
   shillings and carry the remainder into the final instalment. Removes the artefact at source and
   makes a printed schedule add up. Needs its own regression evidence against `supabase/tests/`.

**Recommendation: option 3 as separately approved work, option 1 until then.** Not touched.

---

## Accessibility

### UI-001 — Field hint text is never announced, and Select / Textarea / MoneyInput never associate their error text

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P1 |
| **Routes** | Every form in the product. 45 files use `Field`, 223 times |
| **Files** | `src/components/ui/form.tsx:153` (`Field`), `:269` (`Input`), `:289` (`Textarea`), `:311` (`Select`), `:346` (`MoneyInput`) |
| **Evidence** | source + computed |
| **Phase** | Phase 2 — design-system layer |

`Field` renders its hint as `<p id="{htmlFor}-hint">` and its error as `<p id="{htmlFor}-error" role="alert">`.
Those ids are generated for something to point at, and almost nothing does:

- `Input` sets `aria-describedby="{id}-error"`, but only when `invalid` is true, and **never** points at `-hint`.
- `Textarea`, `Select` and `MoneyInput` set `aria-invalid` and **no `aria-describedby` at all**.

Counted across the codebase: **111 `hint=` props** and **124 `error=` props** are passed to
`Field`, and **63 `Field`s wrap a `Select` or a `Textarea`**.

**Impact.** A screen-reader user is told a control is invalid but not why, and never hears the
supporting sentence underneath any control. In a product where the fields are money amounts,
member numbers and phone numbers, the hint is often the only thing that says what format is
expected. WCAG 2.2 **1.3.1 Info and Relationships** and **3.3.2 Labels or Instructions**.

**Root cause.** The association was done by hand on the one screen where someone thought about it
— `src/app/(auth)/login/LoginForm.tsx:66` wires `aria-describedby` to both `-error` and `-hint`
correctly — and was never lifted into the primitive, so every later form inherited the gap. The
pattern is known; it is just not systematised. Only 5 `aria-describedby` attributes exist in the
whole of `src/`.

**Recommended fix.** Have `Field` own the association rather than leaving it to the caller: give it
a context (or clone its child) that passes the computed `-hint` / `-error` ids down, and make all
four controls read them. One change in `form.tsx` fixes all 223 call sites without touching any of
them. Suggested command: `/impeccable harden`.

---

### UI-002 — 2.05:1 text contrast on the selected loan-term chip

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P1 |
| **Routes** | `/loans` (member portal) |
| **Files** | `src/app/(member)/loans/page.tsx:154` |
| **Evidence** | computed from `tailwind.config.ts` |
| **Phase** | Phase 2 |

`text-on-tertiary-container` (`#065f38`) on `bg-tertiary-container` (`#12965a`) measures
**2.05:1**, against the 4.5:1 WCAG 2.2 **1.4.3** minimum for body text. Dark green on mid green.

**Root cause.** A token-pair misuse, not a broken palette. `on-tertiary-container` is designed to
sit on the pale tint `tertiary-fixed` (`#dcf5e8`), where it measures **6.76:1** and passes — which
is exactly how the rest of the system uses it (`primitives.tsx:426`, `:487`, `states.tsx:98` all
pair it with `bg-tertiary-fixed`). This one call site reached for the saturated container instead.

**Recommended fix.** `bg-tertiary-fixed` in place of `bg-tertiary-container` on that chip. One
line. Verify the selected state still reads as selected against its unselected sibling.

---

### UI-003 — Checkbox borders fall below the 3:1 non-text contrast floor

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | Membership fees, fee collection, and any form with a checkbox |
| **Files** | `src/components/ui/form.tsx:557`, `src/components/fees/FeeManager.tsx:246`, `src/components/fees/MemberFeeActions.tsx:152` |
| **Evidence** | computed |
| **Phase** | Phase 2 — token work |

`border-outline` (`#8d97ac`) on `surface` (`#ffffff`) measures **2.94:1**. WCAG 2.2 **1.4.11
Non-text Contrast** requires 3:1 for the visual boundary of a control. It misses by 0.06, which is
a real failure and a trivial one.

**Root cause.** `outline` is a general-purpose grey chosen to be quiet; it is doing double duty as
the boundary of an interactive control, where quietness is a conformance problem.

**Recommended fix.** Either nudge `outline` to around `#8a94a9` or darker, or — better, because
`outline` is used for non-interactive things too — add a `control-border` token at ≥3:1 and point
the three checkboxes at it. Note that changing the `outline` value touches every consumer, so
measure before and after.

---

### UI-004 — The reduced-motion rule removes feedback instead of reducing motion

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | Every route |
| **Files** | `src/app/globals.css:421` |
| **Evidence** | source |
| **Phase** | Phase 5 — motion, or Phase 2 if the token/CSS layer is opened first |

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    ...
  }
}
```

The blanket `0.01ms !important` on `*` is the pattern the Impeccable audit criteria call out
specifically: it does not reduce motion, it deletes every transition, including the ones that
carry meaning. This product has 97 `transition-colors` and 30 `transition-shadow` declarations
doing exactly that — a row acknowledging a hover, a control acknowledging focus, a figure
acknowledging that it changed.

**Impact.** A member who sets "reduce motion" — plausibly the same older member who needs
pinch-zoom — loses the state feedback the interface uses to confirm their actions, which is the
opposite of what the preference asks for.

**Recommended fix.** Keep the kill for the three decorative keyframes (`slide-up`, `fade-in`,
`skeleton-pulse`) and leave colour and shadow transitions at a short duration, or drop them to
~1ms rather than removing them. The preference means "do not move things", not "do not respond".

---

### UI-005 — Disclosure chevron below the non-text contrast floor

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `src/components/ui/primitives.tsx:241` |
| **Evidence** | computed |
| **Phase** | Phase 2 — resolved by the same token decision as UI-003 |

`text-outline` on `surface` is the same **2.94:1**. It is the chevron that says a row opens, so it
is a meaningful icon under WCAG 1.4.11, not decoration. It turns `text-primary` on hover, which
helps a pointer user and not a touch user.

---

## Design-system integrity

### UI-006 — The signed-out experience runs on a second, undeclared palette

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P1 |
| **Routes** | `/login`, `/forgot-password`, `/reset-password`, `/help`, `/no-member-record` |
| **Files** | `src/components/auth/AuthShell.tsx` (~20 literals), `src/components/auth/RecoverySupport.tsx`, and 8 other files |
| **Evidence** | source |
| **Phase** | Phase 2 |

`tailwind.config.ts:19` states the rule plainly:

> `Never introduce a raw hex in a component. Add a token here instead.`

There are **63 raw hex literals across 10 `.tsx` files**, and the concentration is the sign-in
experience. `AuthShell.tsx` is built from `#0a2660`, `#0e3483`, `#f2c200`, `#2563c9`, `#1f9d55`,
`#f0a92b` and `#5b4bc4`. **None of those is a token**, and none of them equals the token it is
standing in for: the navy chrome token is `ink` `#0a2148`, the interactive blue is `primary`
`#123a86`, the gold is `secondary-container` `#f5c518`.

So the first screen every member and every clerk sees is the one screen not built from the design
system — and it is a near-miss rather than a deliberate contrast, which is the kind of divergence
that reads as sloppiness rather than intent.

The remaining literals are more defensible and should be judged separately:
`finance/Charts.tsx`, `staff/TrendChart.tsx` and `staff/FinancialActivity.tsx` need literal `fill`
and `stroke` values for inline SVG, and `primitives.tsx:210–215` is a JS colour map that duplicates
six token values for the same reason.

**Root cause.** The sign-in screens were composed as artwork, before or beside the token
re-mapping that `DESIGN-FIDELITY.md` records, and were never folded back in.

**Recommended fix.** Decide whether the auth palette is *intended* to differ. If it is, promote it
to tokens (`auth-navy`, `auth-navy-deep`, `auth-gold`) so the divergence is declared and
consistent. If it is not, re-map onto `ink` / `ink-deep` / `primary` / `secondary-container` and
delete the literals. Either way the SVG charts should read their colours from a small exported
token object rather than from scattered literals. Suggested command: `/impeccable extract`.

---

### UI-007 — A local `Card` shadows the design-system `Card`, which nothing imports

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | `/profile` (member portal) |
| **Files** | `src/app/(member)/profile/page.tsx:170` and `src/components/ui/primitives.tsx:81` |
| **Evidence** | source — import and JSX analysis across all 270 `.ts`/`.tsx` files |
| **Phase** | Phase 2 |

`primitives.tsx` exports `Card`. **No file imports it.** The three `<Card>` elements in the product
all render a 9-line local `Card` declared at the bottom of the member profile page, which takes a
different prop shape (`title` + `children`) from the exported one.

**Recommended fix.** Pick one. Either the profile page adopts the exported `Card` (or `Panel`,
which 22 files already use 53 times for the same job) and the local one goes, or the exported
`Card` is dead and goes. Do not leave two.

---

### UI-008 — Five exported primitives nothing uses

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `src/components/ui/primitives.tsx`, `src/components/ui/form.tsx` |
| **Evidence** | source — import and JSX analysis |
| **Phase** | Phase 2 |

Zero importers and zero JSX elements anywhere in `src/`:

| Export | Module |
| --- | --- |
| `SignedMoney` | `ui/primitives.tsx:52` |
| `SectionHeader` | `ui/primitives.tsx:575` |
| `DetailRow` | `ui/primitives.tsx:717` |
| `Toolbar` | `ui/primitives.tsx:896` |
| `RadioCard` | `ui/form.tsx:521` |

For contrast, the system is otherwise well adopted: `Field` 223 uses, `Alert` 147, `Button` 134,
`Money` 125, `Input` 112, `Badge` 69. This is not a neglected design system; it has five loose ends.

**Recommended fix.** Delete them, or adopt them where they were clearly meant to go — `DetailRow`
in particular looks like the thing the member profile page reimplemented (see UI-007).

---

### UI-009 — `darkMode: 'class'` is declared and dark mode does not exist

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `tailwind.config.ts:24` |
| **Evidence** | source |
| **Phase** | Phase 2 |

`darkMode: 'class'` is configured. There are **zero `dark:` variants** in all 214 `.tsx` files, and
nothing anywhere adds or removes a `dark` class. (`scroll.tsx` has a `tone: 'light' \| 'dark'`
prop and `scroll-thumb-dark` tokens, but those are a scrollbar-on-navy treatment, not a theme.)

**Impact.** None on a user today. It matters because the config is the document a future
contributor reads to learn whether this product has a dark theme, and it currently says yes.

**Recommended fix.** Remove the declaration, or open dark mode as explicit scoped work. Do not
leave it as an unkept promise. A real dark mode here is a MAJOR item — 61 colour tokens would each
need a dark counterpart — and must be approved on its own, not slipped into a styling pass.

---

### UI-010 — The token file documents an `accent` token that does not exist

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `tailwind.config.ts:20` |
| **Evidence** | source |
| **Phase** | Phase 2 |

The header comment says "`primary` is the brand navy. `accent` is the gold." There is no `accent`
token. The gold is the `secondary*` ramp. A contributor following the comment writes
`text-accent`, gets nothing, and reaches for a hex — which is plausibly one origin of UI-006.

---

### UI-011 — Accent border on a rounded card

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `src/components/auth/RecoverySupport.tsx:11` |
| **Evidence** | Impeccable detector (`border-accent-on-rounded`), verified in source |
| **Phase** | Phase 2 |

`border-t-4 border-[#bf9644]` on a `rounded-[28px]` card: a 4px straight bar meeting a 28px
corner radius, so the bar's ends are clipped by the curve. Also carries a raw hex (UI-006).

---

### UI-012 — Side-tab accent border on the member register

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `src/app/(staff)/staff/reports/members/page.tsx:147` |
| **Evidence** | Impeccable detector (`side-tab`), verified in source |
| **Phase** | Phase 2 |

`border-l-4` down one side of a rounded box. A full border, a background tint or a leading label
says the same thing without the tab.

---

### UI-013 — Three CSS modules are named after components that do not exist

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `src/components/staff/StaffDashboard.module.css`, `OverviewDashboard.module.css`, `SuperAdminDashboard.module.css` |
| **Evidence** | source |
| **Phase** | Phase 2 |

25 KB of CSS named for `StaffDashboard.tsx`, `OverviewDashboard.tsx` and `SuperAdminDashboard.tsx`,
none of which exists. All three are imported by `src/components/layout/StaffShell.tsx` (and two by
the dev preview routes), so **this is a naming problem, not dead code** — it was checked, and every
one of the project's eight CSS modules has at least one importer.

**Recommended fix.** Rename to match the importer, or split `StaffShell`'s styles the way the
filenames claim they already are.

---

## Performance

### UI-014 — The icon font is a cross-origin render-blocking request, and icons are invisible until it lands

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | Every route |
| **Files** | `src/app/layout.tsx:81–82`, `src/lib/icons.ts:65–68`, `public/sw.js:27` |
| **Evidence** | source |
| **Phase** | Phase 4 — performance |

The typefaces are handled well: Inter and Caveat are self-hosted by `next/font`, with the
reasoning written down. The **icon** font is not. `layout.tsx` emits a
`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?...">` on every page, and
`lib/icons.ts` sets `display=block`.

Three consequences, in a product whose own code comments describe the target device as "a low-end
Android phone over 3G":

1. A cross-origin round trip (DNS, TLS, CSS, then the font) before any icon paints, even with the
   `preconnect`.
2. `display=block` means the block period renders **nothing**, so icon-only controls — the member
   bottom bar, the staff rail, every icon button — are blank boxes until the font arrives. The
   `globals.css` comment explains the choice as avoiding a flash of ligature text, which is a real
   problem; blank is the other horn of the same dilemma, not a solution to it.
3. `public/sw.js` does not cache it. Its header comment says it caches "the fonts the browser has
   already fetched", but `STATIC_PREFIXES` is `['/icons/', '/brand/']` and the font is on
   `fonts.gstatic.com`. So the claim in the comment is not what the code does.

The subsetting is excellent and should be kept — `icon_names` takes the font from ~350 KB to
roughly 15 KB, and `lib/icons.ts` maintains the list deliberately.

**Recommended fix.** Self-host the subset: fetch it once at build time and serve it through
`next/font/local` from the app's own origin. That removes the third-party round trip, lets the
existing service worker cache it under a path it already handles, and makes `display` a free
choice rather than a trade between blank and flashing. Correct the `sw.js` comment either way.
Suggested command: `/impeccable optimize`.

---

### UI-015 — `transition-all`

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Evidence** | source — 2 occurrences |
| **Phase** | Phase 2 |

Two `transition-all` declarations against 97 `transition-colors` and 30 `transition-shadow`. The
codebase's own convention is to name the property; these two do not, so they animate layout
properties too.

---

### UI-016 — An installed Tailwind plugin used once

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Evidence** | source |
| **Phase** | Phase 2 |

`@tailwindcss/container-queries` is a dependency and is registered in `tailwind.config.ts`; one
file uses `@container`. Either adopt it (several of the dashboard panels would read better with
container queries than with viewport breakpoints) or drop it.

---

## Information architecture

### UI-017 — The sign-in help page is reachable by no link

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | `/help` |
| **Files** | `src/app/help/page.tsx`, `src/middleware.ts:27`, `src/app/(auth)/login/LoginForm.tsx:170` |
| **Evidence** | source — every `href` in `src/` cross-checked against every route |
| **Phase** | Phase 2 or 3 |

`/help` is a finished "Help signing in" page. It is deliberately public — `middleware.ts` lists it
in `PUBLIC_PATHS` with the comment *"the people who need it are by definition locked out"* — and it
has a back-arrow to `/login`.

**Nothing links to it.** Every `href` in the codebase was collected and checked against the router:
the only reference to `/help` anywhere in `src/` is the middleware allowlist. The sign-in screen
offers `/forgot-password`, a `tel:` link and a `mailto:` link, and no route to the page written for
this exact moment.

**Impact.** Nielsen heuristic 10. A member locked out on a phone cannot reach the help that exists,
and will ring the office instead — which is the cost the page was written to avoid.

**Root cause.** The page, its route and its middleware exemption were all added; the entry point
was not.

**Recommended fix.** Link it from the sign-in screen beside "Forgot password", and from
`/no-member-record`. One line each.

---

## Audit infrastructure

These are the only issues touched during Phase 1. All three are tooling, not interface.

### INF-001 — `responsive-check.mjs` could not run in a container — **FIXED in Phase 1**

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Files** | `scripts/responsive-check.mjs:170` |
| **Status** | Fixed on `ui-modernization` |

Every other browser script in `scripts/` accepts `CHROMIUM_PATH` (or `CHROME_PATH`) so a machine
whose Chromium is not the revision Playwright expects can still run it. `responsive-check.mjs`,
the one script that *is* the responsive audit, did not: it called `chromium.launch()` with only
`args`, so on this container it failed with Playwright's "run npx playwright install" error and
the audit could not be run at all.

**Fix applied.** Added `executablePath: process.env.CHROMIUM_PATH || undefined`, matching
`dashboard-accessibility-check.mjs`, `super-admin-check.mjs`, `overview-check.mjs`,
`member-dashboard-check.mjs` and `staff-dashboards-check.mjs`. No other behaviour changed.

**Result.** The script now runs and reports **45/45 viewport checks clean**, which supersedes the
39/45 recorded in `docs/RESPONSIVE.md` — a document that says of itself that its pass count is
stale. See DOC-001.

---

### INF-002 — `.gitignore` discarded the Phase 1 evidence directory — **FIXED in Phase 1**

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P1 for the audit, none for users |
| **Files** | `.gitignore:66` |
| **Status** | Fixed on `ui-modernization` |

Line 66 is a bare `screenshots/`, which in git matches a directory of that name **at any depth** —
so `docs/ui-modernization/screenshots/`, the evidence path this phase is required to produce, was
ignored along with the scratch output it was written for.

**Fix applied.** Added a negation for `docs/ui-modernization/screenshots/`, following the
precedent already in the file three lines above, where `documentation/screenshots/` is re-included
for the same reason: *"the manual screenshots are a deliverable, not audit output."*

---

### INF-003 — Stale default browser paths in the documentation tooling — **NOT FIXED, outside scope**

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `documentation/source/lib.mjs:14`, `documentation/source/render-pdf.mjs:11` |
| **Status** | Recorded only |

Both default to `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`, which does not exist on this
container (it has `chromium-1243`). Both read `process.env.CHROME_PATH` first, so neither is
broken — it is a stale default, and it costs a reader one confusing error before they find the
override.

Not fixed because `documentation/source/` is the manual-building pipeline, not UI and not audit
infrastructure for this phase. Worth a one-line change by whoever next touches that pipeline.

---

## Documentation

### DOC-001 — `docs/RESPONSIVE.md` pass count is stale, and now demonstrably so

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `docs/RESPONSIVE.md` |
| **Phase** | Phase 2, or whenever the responsive work lands |

The document records **39/45** clean with six failures, all `/login` below 1024px, and says in its
own superseded-notice that "the pass count and the route list are stale until the script is re-run
against the current routes." It has now been re-run (see INF-001): **45/45 clean**. The six
`/login` failures it describes no longer occur.

It also covers 5 routes of the 83 the router serves — all five unauthenticated — which is worth
stating in the document itself so no one mistakes it for whole-product coverage.

Left for a later phase rather than edited now: rewriting a design document is not Phase 1 scope,
and the number will change again as soon as any styling work begins.

---

## Checked and found not to be defects

Recorded because an audit that only lists problems cannot be checked, and because each of these
was a plausible suspicion that the evidence closed.

| Suspicion | What the evidence showed |
| --- | --- |
| `/staff/finance/new/collection` guards with `requireUser` while every sibling uses `perm:finance.record` — an authorization gap? | **No.** It calls `requireUser()` then `canAny(user, 'finance.record', 'savings.record')` and redirects on failure (`page.tsx:23`). The wider guard is deliberate: a cashier or field officer holding `savings.record` must be able to record a member collection. A static grep for `requirePermission` simply does not see `canAny`. |
| Six `/dev/preview/*` routes carry no permission guard — exposed in production? | **No.** Double-gated. `middleware.ts:31` drops `/dev` from `PUBLIC_PATHS` when `NODE_ENV === 'production'`, and all six pages independently call `notFound()` in production. Verified live against a production build: all six return **307** to `/login`. |
| `finance/SearchBox`, `finance/Pager`, `finance/DocStatusBadge` duplicate design-system components? | **No.** All three compose it — `SearchBox` wraps `ui/form`'s `SearchInput`, `Pager` wraps `Button`, `DocStatusBadge` wraps `Badge`. This is the intended layering. |
| Three `staff/*.module.css` files have no matching component — 25 KB of dead CSS? | **No.** All eight CSS modules in the project have importers; these three are imported by `layout/StaffShell.tsx`. Only the naming is wrong (UI-013). |
| Loading, empty and error states are inconsistent? | **Largely no.** They are systematised and adopted: `EmptyState` in 55 files, `ErrorState` 37, `Alert` 56, and six skeleton variants across 10–16 files each. Four files hand-roll an empty state instead (`staff/finance/ledger/page.tsx`, `finance/AccountCards.tsx`, `finance/Documents.tsx`, `accounts/MemberAccountPanel.tsx`) — a small consistency item for Phase 2, not a systemic gap. |
| Zoom is locked, as the Stitch export had it? | **No.** `layout.tsx:59–69` sets `maximumScale: 5` with a comment explaining that locking zoom fails WCAG 1.4.4 and that the membership includes older members who rely on pinch-zoom. |
| Generic AI-generated design patterns, excessive gradients, unnecessary animation? | **No.** The Impeccable detector returned 2 findings across 214 components (UI-011, UI-012). The motion system is three keyframes and eleven `animate-*` usages in the whole product. One `gold-gradient` token, used as a hero rule. This is a restrained, deliberate interface; see the [audit](PHASE-01-AUDIT.md) for the full reasoning. |

---

## Accessibility (continued) — found by the rendered sweep and the dual critique

### UI-018 — Every input placeholder in the product fails text contrast, and 19 other translucent texts with it

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P1 |
| **Routes** | Every route with a form or a search box — i.e. most of them |
| **Files** | `src/components/ui/form.tsx:255` (`CONTROL_BASE`), `src/components/layout/StaffShell.tsx:307`, and 19 further sites |
| **Evidence** | computed from tokens **and** independently measured from rendered pixels — two methods, agreeing to two decimal places |
| **Phase** | Phase 2 |

`on-surface-variant` (`#5a6782`) is a sound token: against `surface` it measures **5.68:1** and
against `surface-container` **5.06:1**, both comfortably over the 4.5:1 WCAG 2.2 **1.4.3** floor.
Every use of it at reduced opacity fails:

| Opacity | on `#ffffff` | on `#eef2f9` | on `#f5f8fc` |
| --- | --- | --- | --- |
| 100% | 5.68:1 PASS | 5.06:1 PASS | 5.33:1 PASS |
| `/80` | **3.70:1** | **3.39:1** | **3.53:1** |
| `/70` | **3.01:1** | **2.83:1** | **2.90:1** |

The worst instance is also the most widespread. `CONTROL_BASE` — the shared class string behind
`Input`, `Textarea`, `Select`, `MoneyInput` and `SearchInput` — contains:

```
placeholder:text-on-surface-variant/70
```

so **every placeholder in the product sits at 2.83–3.39:1**. The staff global search
(`StaffShell.tsx:307`) uses `/80` and reaches only 3.39:1. A further 19 body-text usages are split
12 at `/70` and 7 at `/80`.

**How this was established.** The two independent assessments disagreed: the design review
concluded contrast was not a problem (it sampled solid text, which passes); the detector pass found
18 failures from rendered pixels. Recomputing from the committed token value plus alpha
compositing reproduced the detector's measured colours exactly — `/70` on white composites to
`#8c95a8` → 3.01:1, `/80` on `#eef2f9` to `#78839a` → 3.39:1. Both assessments were right about
different things; the opacity modifier is the thing they were each half-seeing.

**Recommended fix.** Do not weaken the token. Either drop the opacity modifiers and use a
purpose-made `on-surface-muted` token that passes at full strength, or raise `/70` and `/80` to a
value that clears 4.5:1 against the lightest background it is used on. Placeholders are text and
get no exemption. One change in `form.tsx:255` fixes every input in the product.

---

### UI-019 — Checkboxes are 20×20px, below the WCAG 2.5.8 minimum

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | Fee collection, membership fees, and every form with a checkbox |
| **Files** | `src/components/ui/form.tsx:557`, `src/components/fees/FeeManager.tsx:246`, `src/components/fees/MemberFeeActions.tsx:152` |
| **Evidence** | rendered — 108 instances measured across the 228-page sweep |
| **Phase** | Phase 2 |

All three sites style the control `h-5 w-5` — **20×20 CSS px**, under the 24px floor of WCAG 2.2
**2.5.8 Target Size (Minimum)** on both axes. The design system has a `h-touch-target-primary`
(44px) token that the text inputs use and the checkboxes bypass.

This is **the same control as UI-003**, whose border measures 2.94:1 against a 3:1 requirement. One
component, two separate conformance failures, one fix.

**Recommended fix.** Give the checkbox a 44×44 hit area (padding or a pseudo-element) while
keeping the 20px visual box if that is the intended look, and take its border colour from the
same token decision as UI-003.

---

### UI-020 — 26 routes skip a heading level, from a single cause

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P1 |
| **Routes** | 26 of the 76 swept — 20 skip `h1 → h3`, 2 skip `h1 → h4`, 2 skip `h2 → h4` |
| **Files** | `src/components/ui/primitives.tsx:700` (`PageTitle`), `:147` (`Panel`), `:589` (`SectionHeader`) |
| **Evidence** | rendered — heading outline dumped on all 228 pages; corroborated independently by the detector pass |
| **Phase** | Phase 2 |

`PageTitle` renders `<h1>`. `Panel` renders `<h3>`. `SectionHeader` renders `<h3>`. **No component
in the design system renders an `<h2>`.** So any page composed of a `PageTitle` and one or more
`Panel`s — the standard composition for this product — emits `h1` followed by `h3`, with nothing
between.

Worst cases: `/staff/transactions` and `/transactions` go `h1 → h4` with neither `h2` nor `h3`
anywhere on the page.

**Impact.** A screen-reader user navigating by heading cannot tell nesting from sibling structure,
and on the two-level skips the outline is actively misleading. WCAG 2.2 **1.3.1 Info and
Relationships**.

**Recommended fix.** Give `Panel` and `SectionHeader` a heading-level prop defaulting to `h2`, and
let the handful of genuinely third-level panels opt down. One change, 26 routes corrected.

---

### UI-021 — Twelve member-portal routes render two `<h1>`s

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | `/`, `/savings`, `/savings/deposit`, `/shares`, `/shares/buy`, `/transactions`, `/transactions/[id]`, `/statements`, `/reports`, `/guarantees`, `/notifications`, `/profile` |
| **Files** | `src/components/layout/TopAppBar.tsx:71` and `src/components/layout/Hero.tsx:110`, `:203`, `:237` |
| **Evidence** | rendered — counted on all 228 pages; corroborated by the detector pass |
| **Phase** | Phase 2 |

`TopAppBar` renders the brand name — "Bakenye SACCO" — as `<h1>`, and `Hero` renders the page's
actual heading ("Welcome, Nakabugo") as another. Every member route that uses both has two. The
staff shell does not, because its header is built differently.

**Recommended fix.** The brand in a header is a label, not the document heading: make
`TopAppBar`'s a `<p>` or a `<span>`, and leave the `Hero`'s `<h1>` as the one true heading.

---

### UI-026 — Seven search inputs have no accessible label

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Files** | `src/components/layout/StaffShell.tsx:303`, `src/components/forms/MemberPicker.tsx:140` |
| **Evidence** | rendered — 7 instances per viewport |
| **Phase** | Phase 2 |

Both render `<input type="search">` with no `<label>`, no `aria-label` and no `aria-labelledby`.
The design system's own `SearchInput` (`ui/form.tsx:474`) does this correctly with an `sr-only`
label — these two hand-roll the input instead of using it. WCAG 2.2 **4.1.2** / **3.3.2**.

**Recommended fix.** Use `SearchInput`, or copy its `sr-only` label.

---

### UI-027 — 52 distinct rendered font sizes, five of them below 12px

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Evidence** | rendered — every leaf text node sampled across 228 pages |
| **Phase** | Phase 2 |

52 distinct computed sizes, including fractional values driven by `clamp()` on the sign-in screen.
Five sit below 12px: **9, 10, 10.5, 11 and 11.5px**. Named instances:
`Sidebar.tsx:247` at 10.5px ("Together We Grow, Prosper and Build") and `Sidebar.tsx:298` at
11.5px.

The type scale in `tailwind.config.ts` is deliberate; what is rendered has drifted well past it
through `text-[13px]`-style arbitrary values. This matters for the older-member persona and it is
also what makes a global type-size increase risky to attempt later — there is no scale to move.

**Recommended fix.** Reconcile the rendered sizes back onto the configured scale and set a floor
of 12px for anything a member reads. Treat it as a precondition for any later accessibility work
on type, not as a cosmetic tidy-up.

---

## Information architecture and flows (continued)

### UI-023 — The install sheet covers the member's dashboard, and can destroy work in progress

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P1 |
| **Routes** | Member portal and staff, at every width |
| **Files** | `src/components/pwa/InstallPrompt.tsx:128–144` |
| **Evidence** | rendered — screenshot at `screenshots/before/evidence/member-dashboard-390-iconfont-ok.png`; the mid-flow loss was reproduced by the design review |
| **Phase** | Phase 3 |

On first load after sign-in the PWA install modal covers the whole viewport. At 390px a member's
balance is entirely behind a scrim before they have read a single figure — **the first thing the
product asks of a member is not "here is your money" but "install me"**. It is shown to staff too,
and on desktop, where it offers to "work from your home screen".

It can also arrive mid-task. The component waits `setTimeout(offer, 900)` and only clears its
trigger cookie *inside* `offer()`; its sole guard is `document.querySelector('dialog[open]')`. A
user who navigates within that window carries the pending prompt to the next route. The design
review reproduced the consequence: signing in, going to `/staff/savings/collect`, searching for a
member and selecting her — and the install sheet appeared instead of the record dialog, with the
search reset and the selection gone. Waiting 3s before navigating made it behave, confirming a
race rather than a one-off.

**Recommended fix.** Demote to a dismissible inline banner below the hero, member portal only,
touch devices only, second session onwards. If it must remain a modal: never for staff; gate on
`visibilityState === 'visible'` plus an idle check (no focused input, no in-flight form); and clear
the trigger cookie on route change so it cannot survive a navigation.

---

### UI-024 — The ledger page is less capable than its own dashboard widget

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | `/staff/transactions` |
| **Evidence** | rendered at 1440×900 |
| **Phase** | Phase 3 |

143 transactions render as full-width cards about 88px tall — roughly six per screen, some two
dozen screens to scroll the set, with several hundred pixels of empty space mid-row at 1440px.
There are no column headers, no sort, no date-range filter, no totals and no running balance.

The dashboard widget on `/staff` renders the *same data* as a proper table with Date & Time, Type,
Member, Description, Amount and Status columns. The dedicated ledger is the weaker of the two.

Direction is also mis-signalled: a withdrawal of UGX 40,000 renders in green while loan repayments
render neutral navy, so colour carries meaning inconsistently and carries it alone. On the member
side, amounts have no sign and no direction at all, and there is no running balance — for a product
replacing a passbook, that is the missing centre.

**Recommended fix.** Promote the dashboard widget's table to the full page, then extend it:
sortable headers, a date-range filter, a running-balance column, a footer total for the filtered
set, sticky headers. Give debits an explicit sign and label, not only a colour.

---

### UI-025 — The cashier's highest-frequency flow costs six interactions and starts on the wrong control

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | `/staff/savings/collect` |
| **Files** | `src/app/(staff)/staff/savings/collect/page.tsx:71`, `src/components/ui/Modal.tsx` |
| **Evidence** | rendered at both widths; flow driven end to end |
| **Phase** | Phase 3 |

Three defects on the screen a cashier uses most:

1. The empty state reads **"Choose a member on the left to open their savings position."** There is
   no left panel at either width — the search sits full-width *above*. It also duplicates the card
   directly above it, which already says "Search for a member". Two stacked empty states, one of
   them describing a layout that does not exist.
2. **The modal opens with focus on its close button**, not the amount field, so every collection
   costs a tab or a click before the first digit.
3. **The Review button sits below the fold on a phone** — measured at y=952 in an 844px viewport —
   although `Modal.tsx:17–19` states the dialog is "capped in height so a long form can never push
   its own action buttons off the screen".

At the brief's figure of 60 counter transactions a day, items 2 and 3 alone are ~120 avoidable
interactions daily.

**Recommended fix.** Delete the "on the left" card and keep one empty state. Autofocus the amount
field. Make the action row `position: sticky` at the foot of the sheet. Then shorten the flow: when
a search returns exactly one match, select it, and let Enter in the amount field advance to Review.

---

### UI-022 — The money field gives no feedback, so an invalid amount is caught two steps too late

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Files** | `src/components/ui/form.tsx:346–409` (`MoneyInput`) |
| **Evidence** | rendered — five values typed into the live field; server schema read in source |
| **Phase** | Phase 2 |

Five values were typed into the live amount field in the collect-savings modal:

| Typed | Shown | Review enabled | Message shown |
| --- | --- | --- | --- |
| `-500` | `500` | yes | none |
| `0` | `0` | yes | none |
| `abc` | *(empty)* | yes | none |
| `12.345` | `12.34` | yes | none |
| `99999999999999` | `99,999,999,999,999` | yes | none |

Not one message. The minus sign vanishes as it is typed. There is no `min`, no `max`, and
`aria-invalid` is only ever set from a prop the caller must pass.

**This is not a financial-integrity failure, and it is important to say why.** The server rejects
both out-of-range values before they reach Postgres:

```js
// src/app/actions/treasury.ts:39-42 — identical schema in financial.ts:24-27
const money = z.coerce.number({ invalid_type_error: 'Enter an amount.' })
  .positive('Enter an amount greater than zero.')
  .max(99_999_999_999, 'That amount is too large.');
```

`amount: money` guards every money-recording action in `treasury.ts` (208, 332, 390, 554, 701),
including the member-collection path. `0` fails `.positive()`; `99,999,999,999,999` fails `.max()`.

So the real cost is a user experience one: a cashier is allowed to carry a doomed value through a
two-step confirmation and is told at the end, generically, instead of at the field, specifically.
The silent stripping of a typed minus sign is the sharper half — a clerk entering a correction may
not notice the character disappear.

**Recommended fix.** Mirror the server's rule in the field: `min` and `max` props matching the zod
schema, a message under the field when either is breached, Review disabled until valid, and an
explicit note when a character is rejected rather than swallowing it. Also set `inputMode="numeric"`
and reject `.` — but see **MAJOR-01** first, because the decimal question is not the UI's to answer
alone.

---

## Visual craft — from the rendered detector pass

### UI-028 — Decorative glow and nested cards on the sign-in screen

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `src/app/(auth)/login/login.module.css:33`, `:42`, `:73`; `src/app/(auth)/login/LoginScene.tsx:56`, `:65` |
| **Evidence** | rendered detector, verified in source |
| **Phase** | Phase 2, with UI-006 |

Ten `dark-glow` findings and a `nested-cards` finding, all on `/login`: zero-offset coloured
box-shadows (`0 0 7px #ffd66e`, `0 0 calc(7*var(--u)) #fbc95288`) and a bordered 20px-radius
`aside` inside a bordered 32px-radius glass card. Also a `hero-eyebrow-chip` — a tracked-uppercase
`<p>` sitting directly above the `<h1>` — which appears only at ≥900px because the stylesheet hides
it below that.

These are the same divergence as UI-006 seen from the other side: the sign-in screen is built in a
decorative idiom the rest of the product does not use. Treat them together.

---

### UI-029 — The sidebar's gold rail marker and the kicker-above-heading pattern

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Files** | `src/components/layout/Sidebar.tsx:87–93`; `src/components/layout/Hero.tsx:107`, `:200`, `:234` |
| **Evidence** | rendered detector, measured in the DOM |
| **Phase** | Phase 2 |

Two shell-level patterns the detector flags on every route that renders them:

- A 3px gold gradient bar down the left edge of a 16px-radius nav item (`side-tab`). The source
  comment defends it — *"legible even where the translucent active pill washes out in bright
  sunlight"* — which is a real argument for a SACCO office. **Judge it, do not reflexively remove
  it**; if it stays, make it a deliberate, documented exception.
- A tracked-uppercase kicker rendered as its own block directly above the `<h1>` on three `Hero`
  variants (`kicker-above-heading`).

Recorded for a decision rather than as a defect to clear.

---

### UI-030 — The app shell scrolls an inner pane, not the document

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P2 |
| **Routes** | Every authenticated route, member and staff |
| **Files** | `src/components/layout/StaffShell.tsx:50`, `src/components/layout/MemberShell.tsx:40` |
| **Evidence** | rendered — measured live at 390×844; independently reproduced after the design review raised it |
| **Phase** | Phase 3 — this is an architectural choice, not a styling one |

Both shells are `h-[100dvh] overflow-hidden` wrapping an inner `min-h-0 flex-1 overflow-y-auto`
pane. The document itself never scrolls. Measured at 390×844:

| Route | Document | Inner pane |
| --- | --- | --- |
| `/staff` | `scrollHeight` 844 = `clientHeight` 844 — **does not scroll** | **5,860px of content in a 779px box** |
| `/staff/transactions` | does not scroll | 2,145px in 779px |

Three consequences:

1. **On Android Chrome the URL bar never auto-hides**, because that behaviour is driven by
   *document* scroll. A member on a small phone permanently loses roughly 10% of their screen.
2. **`/staff` is 7.5 screens tall at phone width** — and its first two screens repeat the same
   three figures (see the design review's note that `UGX 4,354,000` and `UGX 4.4M` appear within
   400px of each other).
3. **Full-page screenshots and some print paths capture only the viewport.** This bit the audit
   itself: 225 of this phase's 228 captures are viewport-height, not full-page. See the limitation
   note in [`PHASE-01-AUDIT.md`](PHASE-01-AUDIT.md) §12.

**Recommended fix.** Let the document scroll and make the chrome `position: sticky` instead of
using a fixed-height shell with an inner scroller. This is a structural change to both shells, so
it belongs in a flow/IA phase with its own regression pass, not in a styling pass. The separate
density problem on `/staff` (repeated figures, eight identical "Signed in with email" rows) should
be addressed at the same time.

---

### UI-031 — A page advertises an access path its own layout makes unreachable

| | |
| --- | --- |
| **Severity** | MINOR · **Priority** P3 |
| **Routes** | `/staff/finance/new/collection` |
| **Files** | `src/app/(staff)/staff/finance/new/collection/page.tsx:23` and `src/app/(staff)/staff/finance/layout.tsx:12` |
| **Evidence** | the role × route matrix cross-checked against `has_permission()` — 1 disagreement in 424 guarded pairs |
| **Phase** | **Touches authorization — needs approval. Recommended action: leave it, or delete the dead branch.** |

The page guards itself with `canAny(user, 'finance.record', 'savings.record')`, deliberately wider
than its siblings so that someone holding only `savings.record` can record a member collection. Its
layout guards the whole `/staff/finance` section with `requirePermission('finance.view')`.

The layout is strictly the more restrictive of the two, so **the `savings.record` branch can never
fire**. The only staff role holding `savings.record` without `finance.view` is `field_officer`:

| Role | `savings.record` | `finance.view` | Observed at `/staff/finance/new/collection` |
| --- | --- | --- | --- |
| `cashier` | yes | yes | rendered |
| `accountant` | — | yes | rendered |
| `field_officer` | **yes** | **no** | **redirected to `/staff/savings/collect`** |

**This is not a security defect.** It fails closed — the effective access is narrower than either
guard alone, never wider. And it costs the field officer nothing in practice: their landing page
*is* `/staff/savings/collect`, which they reach and which is where their collection workflow lives.

What it is, is **a guard that advertises a capability it cannot deliver**, which will mislead the
next person who reads it and reasons about who can record a collection.

**Recommended action.** Either remove `'savings.record'` from the `canAny` so the page states what
it actually permits, or — if field officers *were* meant to reach this route — grant them
`finance.view`. **The second option widens access and must not be done without explicit approval.**
The first is a two-word deletion but still edits authorization logic, so it is recorded here rather
than fixed. The safe default is to leave it alone: nothing is broken for a user today.

---

## Independent review of Phase 2 — findings and responses

An adversarial review was commissioned, briefed to find fault rather than endorse. It was
commissioned twice: the first run died on an account rate limit part-way through and is not
reported here. The second found **one MAJOR defect this phase introduced that every automated
check missed**, and was right about it.

Its central criticism is worth keeping: *"The change was reasoned about carefully in prose and
never looked at in a browser."* The automated sweep measured overflow, heading order, labels and
targets — it never measured computed colour on the chrome being edited, which is exactly where the
damage was.

### UI-034 — The active sidebar icon became an unreadable gold block — **FIXED**

| | |
| --- | --- |
| **Severity** | **MAJOR** (introduced by Phase 2, found by review, fixed in Phase 2) |
| **Routes** | `/staff/admin`, `/staff/desk`, `/staff/finance`, `/staff/loans-desk`, `/staff/savings/collect` |
| **Files** | `src/components/layout/Sidebar.tsx` × `src/components/staff/SuperAdminDashboard.module.css:7` |

Removing the gold rail `<span>` (UI-029) left `SuperAdminDashboard.module.css:7` —
`[data-sidebar] nav a[aria-current='page'] > span:first-child { height: 36px; background: #ffc324 }`
— matching the **icon** instead. Measured live on `/staff/admin`: the icon span computed
`background rgb(255,195,36)` with `color rgb(232,184,0)`. **Gold glyph on a gold block, 1.16:1.**
The icon identifying the current section was invisible on the five busiest staff screens.

Two things make this worse than a slip:

1. **The rail was never mine to remove.** The gold bar on those dashboards is drawn by
   `SuperAdminDashboard.module.css:6` as `inset -2px 0 #e9b72c` on the link itself. Deleting the
   span removed the marker only on routes that module does not reach — so the product briefly
   marked its active item two different ways depending on the route.
2. `StaffDashboard.module.css:1` states the chrome is *"composed, never edited"*. A component
   change that silently invalidates a `:global` selector in that chrome breaks the contract just
   as surely as editing the file.

**Fixed** by restoring the span, with the reasoning recorded at the site. **UI-029 is reopened**:
removing the rail means editing the approved chrome, which is a decision for the client, not a
component refactor.

### UI-035 — `/profile` lost its description-list semantics and row dividers — **FIXED**

| | |
| --- | --- |
| **Severity** | **MAJOR** (introduced by Phase 2, found by review, fixed in Phase 2) |

Swapping the page's local `Card` for `Panel` (UI-007) dropped the `<dl className="divide-y">` the
local component provided. `Panel` renders a plain `<div>`, so the page shipped **15 `<dt>` and 15
`<dd>` with no `<dl>` ancestor** — invalid HTML, and the term/definition pairing lost to assistive
tech — plus every row divider gone.

**Fixed:** the three panels wrap their rows in `<dl className="divide-outline-variant divide-y">`.
Re-measured: 3 `<dl>`, 15 `<dt>`, 15 `<dd>`, **0 orphans**, 12 of 15 rows bordered (the three
last-children correctly are not).

**The lesson is about the swap, not the page.** Replacing a bespoke container with a system one
must account for everything the bespoke one did. `Panel` provides no list semantics; a caller
rendering `<dt>`/`<dd>` has to supply the `<dl>`.

### Reverted after review — the hero kicker change

The review showed the kicker removal had three consequences I had not checked:

- It orphaned **five** `:global([data-hero] p:first-child)` rules across
  `SuperAdminDashboard`, `StaffDashboard`, `OverviewDashboard` and `MemberDashboard` modules, so
  **the gold hero accent disappeared from four dashboards**.
- `MemberHero` **deleted** "Member Dashboard" rather than moving it, while the comment I left
  claimed nothing was lost. The member dashboard's only `h1` became "Welcome, Nakabugo" — the
  greeting-as-page-title the staff change had been written to eliminate twenty lines earlier.
- The merged line read as a metadata strip: greeting · date · subtitle.

`Hero.tsx` is **reverted to its approved composition**; the only surviving change is the
`text-white/45 → /70` contrast fix, which the review confirmed. The member dashboard header's
order is restored too; its `.eyebrow` keeps the contrast fix (11px `#637896` at 4.32:1 → 12px
`#5a6782` at 5.68:1), which was a genuine failure and is independent of the composition.

**This is now a decision, not a defect.** The Impeccable craft floor bans a kicker above a heading
outright. This product's approved chrome deliberately styles one gold. Those cannot both hold, and
the governance says the existing design wins until someone decides otherwise. Recorded as part of
**MAJOR-02**.

### Also fixed from the review

| Finding | Response |
| --- | --- |
| `/savings` outline was `h1 → h3 → h3 → h2` (non-monotonic; DOM order differs from source order) | Both cards are now `h2`. Outline is `h1` then `h2`s at 1440 and 390 |
| `/loans/repay` would ship two `h1`s at mobile when a repayable loan exists — `titleAsHeading` plus `PaymentGuide`'s own `h1` | `titleAsHeading` dropped on that branch; the empty branch keeps it |
| `aria-label="Search member by ID or name"` overrode the visible `Field` label (WCAG 2.5.3 label-in-name) | Replaced with a real `htmlFor`/`id` binding — which also makes that `Field`'s hint announced, fixing one of the no-`htmlFor` sites below |
| `accent-color` on checkboxes is dead CSS — `@tailwindcss/forms` sets `appearance: none` | Removed, with the reason recorded in its place |
| "11 checkbox sites" | **10**, in 8 files. Verified: `grep -ro border-control-border src/ \| wc -l` |
| `tailwind.config.ts` asserted "text colours are used at full opacity" — false at 33 sites | Rewritten to state the real rule and the one exception, with the measured range (4.93–9.19:1) |

## Phase 4 — found by the independent review

| ID | Severity | Finding | Status |
| --- | --- | --- | --- |
| UI-055 | **MAJOR** | The phase authored a financial presentation standard forbidding misleading abbreviated notation and shipped it violated: `/staff` dropped rounded figures while `/staff/shares`, `/staff/savings`, `/staff/finance/income-expenses` and `/staff/membership-fees` kept them, so one share capital read `UGX 3,450,000` on one screen and `UGX3.5M` (over by 50,000) on another. **Phase 4 made this worse** — before it, both screens agreed | **Fixed** — every call site exact; `FundsStrip`'s dead `fullAmounts` path removed. Chart axis labels keep a labelled abbreviated scale, now a written exception |
| UI-056 | **CRITICAL by impact** | Removing rounded notation from `/staff/savings` then rendered `UGX 4,354,00` at 320px — a lost trailing zero readable as 435,400. **I caused it, the probe caught it, and I misread the probe as an artefact**; the screenshot settled it | **Fixed** — stat grids one column below 420px |
| UI-057 | **MAJOR (instrument)** | The probe examined an element only when its *entire* text was an amount, so every figure sharing a line with other words was never checked — about one occurrence in five on `/staff`. Proved by the reviewer using the probe's own module: four defects, zero reported | **Fixed** — amounts inside mixed text are located and measured on their own |
| UI-058 | **MAJOR (instrument)** | `elementFromPoint` answers only inside the viewport, so the occlusion check was **silently inert below the fold** — on a real page, most of it | **Fixed** — elements are scrolled into view first, and the page is waited on until its height holds still |
| UI-059 | MAJOR (instrument) | Occlusion could not be made deterministic: three identical runs gave 2, 1 and 0 hits on a figure that direct hit-testing and two screenshots show is clean | **Resolved by design** — occlusion reports `needsEye` for human confirmation; the blocking signal is geometric (ink leaving the box a reader perceives). Blocking gate now 0 across three consecutive runs |
| UI-060 | MINOR | The `/staff` footnote split between `UGX` and `800,000` at 1440 — **in this phase's own committed evidence, which I had looked at and accepted** | **Fixed** — the figure is a node with a narrow, tested `nowrap` |
| UI-061 | MINOR | `/staff` at 320 ellipsised `UGX 76,666.67 due`; one digit of growth from losing a digit silently | **Fixed** — the reminder detail no longer truncates |
| UI-062 | COSMETIC | Deleting `HeroKicker` orphaned five CSS rules targeting `[data-hero] p:first-child` — **the identical failure mode UI-036 documented, committed by the commit documenting it** | **Fixed** — the rules name `[data-hero-context]` instead of a DOM position |
| UI-063 | COSMETIC | The 15rem grid comment justified itself with five tiles when four remained; the Tailwind column classes on that grid were inert | **Fixed** — back to 16rem with an accurate comment; dead classes removed |
| UI-064 | MINOR | The coverage matrix recorded three routes as unassessed whose rendered output this phase changed | **Fixed** — 10 → 16 routes changed and inspected |

---

## Phase 4 additions

| ID | Severity | Finding | Status |
| --- | --- | --- | --- |
| UI-049 | **CRITICAL by impact** | `/staff/shares` at 768–810px cut `UGX 3.5M` by 6px against its own card. Three stat cards from 640px left ~110px of inside width for a figure needing 115px | **Fixed** — the stat row is three-up only from `lg`. Found by looking; the money probe had reported the page clean |
| UI-050 | **MAJOR (instrument)** | The money probe skipped **every compact figure in the product**. Its text extraction rejected any element holding both its own text and a child, and the compact form renders its currency in a child span — so `UGX 3.5M` was invisible to the gate that exists to catch exactly that | **Fixed** and pinned with its own negative control |
| UI-051 | **MAJOR (instrument)** | The probe's grouping key omitted the new defect flags, so a defective element was merged into a clean one sharing its class. A figure whose digits disagreed with its stated value was folded into a row reporting nothing wrong | **Fixed** — every flag is in the key |
| UI-052 | MAJOR | The SACCO overview stated its headline figures twice within one eyeful, in two notations: `UGX 4,354,000` in the hero panel against `UGX 4.4M` in the tile 330px below. Two renderings of one number read as two numbers | **Fixed** — the duplicate panel removed, exact figures, both loan figures kept in one tile |
| UI-036 | MAJOR | *(carried from Phase 2, approved for Phase 4.)* Two dashboard modules styled panel titles by tag `h3`; Phase 2's move to `h2` orphaned both rules, so `/staff/admin` showed two panel-title sizes | **Fixed** — rules match `:is(h2, h3, h4)`; one heading size measured across all four panels |
| UI-053 | MINOR | The hero kicker pill stated the page identity a third time, above the heading, on every hero | **Fixed** — words kept below the heading; the role now also shows on mobile, where the header's role label does not |
| UI-054 | INF | The dashboard chrome is 104 lines of `:global()` descendant overrides restating what components already say, coupled to tag names and DOM positions that any accessibility fix breaks. UI-036 is the second time this has silently orphaned a rule | **Recorded, not attempted.** Reducing it is the right next move and is a refactor, not a visual change |

---

## Phase 3 additions

| ID | Severity | Finding | Status |
| --- | --- | --- | --- |
| UI-041 | MINOR | `/staff/admin` Recent Transactions hid 111px of an 838px table in a 727px viewport: the `Status` heading cut to `St`, every status pill sliced in half down a hard vertical line, and the scroll arrow sitting on the same hard edge | **Fixed** — overlay scrollers fade 20px at whichever edge still has content (`ui/scroll.tsx`). 20px, not 56px: the wider gradient dimmed the last digits of `UGX 76,666.67` |
| UI-042 | **MAJOR by impact** | The currency was breaking onto its own line on 11 distinct elements, including `UGX 0` — and in the member and loan registers the figure was **truncated** to `UGX 537…`, which a cashier can read as a tenth of the real sum | **Fixed.** `formatUGX` joins currency and digits with a breaking space and `money.ts` is protected, so the break is prevented in the presentation layer. Registers use a wrapping row instead of a fixed three-column grid. 13 defect groups → 1 |
| UI-043 | **MAJOR** | The focus ring was `colors.primary` (#123a86) on the navy rail (#102e60 → #061531): **1.25:1**, where WCAG 2.2 requires 3:1 of a focus indicator. A keyboard user crossing the navigation had a ring present in the DOM and invisible on screen | **Fixed** — both rails and both drawers take the chrome's gold: 7.14:1 at worst, 9.74:1 at best. Found by *looking* at a screenshot; the keyboard probe had reported "without a visible ring: 0", which was true of whether an outline exists and silent on whether it can be seen |
| UI-044 | MINOR | `/staff/members` at 320px squeezed the status chips into 126px, cutting `Active` to `Activ` against the sort control | **Fixed** — the chips hold a 160px basis so the sort control wraps to its own line |
| UI-045 | MINOR | The staff rail carried a second copy of the crest, under a *different* tagline from the lockup above it: `brand.motto` at the top, a hardcoded "Stronger Members, Brighter Futures" at the foot | **Fixed** — both phrases kept, duplicate mark removed, plaque now one line |
| UI-046 | MINOR | The member statement rendered its money columns by hand with no `nowrap`, so `UGX 12,000` sat on two lines **in a printed financial record**; `/staff/shares` and the finance account cards did the same | **Fixed** |
| UI-047 | MINOR | The PWA install offer takes the screen and the focus immediately after every sign-in, and will land on a cashier mid-entry | **Partly fixed** — it now waits while a field has focus, or the tab is hidden. *Whether it should appear at all on a staff sign-in is a product decision, not mine* |
| UI-048 | INF | The member rail offers **Sign out**; staff must find it in the header dropdown, and the staff mobile drawer has no sign-out at all | **Recorded, not changed.** Adding an auth control to the staff rail sits close enough to Phase 3 §12 that it is yours to approve |
| UI-029 | — | Reassessed as authorized. The gold rail marker **stays**: two dashboard CSS modules draw and depend on it, and removing it once produced gold-on-gold at 1.16:1 on five staff screens. The hero kicker keeps its words and changes shape — a pill, which the heroes already use for metadata — because the earlier removal deleted "Member Dashboard" and lost information | **Resolved** |
| UI-030 | MAJOR | The document still does not scroll on any authenticated route: `/staff` holds 5,870px in a 779px pane at 390×844. Costs Android Chrome's collapsing URL bar on every member screen | **Evaluated, not changed** — see `phase3/UI-030-EVALUATION.md`. Architectural, so it needs your approval |
| MAJOR-02 | MAJOR | The sign-in screen's separate visual language | **Resolved visually.** `login.module.css` only; no change to the form, its action, its fields, its redirect or any auth code. Every text pair now meets its contrast floor at 1440 and 390 (lowest 4.84:1) |

### Withdrawn after measurement

| ID | Claim | Why withdrawn |
| --- | --- | --- |
| P5 (plan item, never an issue ID) | "Dashboard tiles cost ~300px each at phone width" | Read off a 2× screenshot. Measured, a KPI card at 390px is **149px**. Recorded rather than quietly dropped |

---

### Accepted, not fixed — recorded for a later phase

| ID | Finding | Why not now |
| --- | --- | --- |
| UI-036 | `Panel`'s `h3 → h2` orphans `SuperAdminDashboard.module.css:24` and `StaffDashboard.module.css:12` (`section > header h3 { 16px/700 }`), so panel titles render 17px/650 where the chrome specifies 16px/700 | Fixing it means editing the approved chrome. The heading level is the correct call for accessibility; the type delta is subtle. **Needs the same decision as MAJOR-02** |
| UI-037 | Hints on `Field`s with no `htmlFor` are still unannounced: `AccountSelect.tsx:78`, `ReceivingAccountField.tsx:120`, `SettingsSectionForm.tsx:287` (`MemberPicker` is now fixed) | Each needs an id wired at the call site. Mechanical, but it is four more files and the pattern is now demonstrated |
| UI-038 | The `Field` context sets `aria-invalid` on *every* control inside an errored `Field`, which would mark a valid sibling invalid | Latent — only `SettingsSectionForm.tsx:353` renders two controls in one `Field`, and that is an either/or branch. Not currently reachable |
| UI-039 | `control-border` measures 2.86:1 on `surface-container-highest` and 3.11:1 on `-high`. It clears 3:1 on every surface it is *currently* drawn on, which is a claim about call sites, not about the token | Worth a second token if a control ever lands on those surfaces |
| UI-040 | The reduced-motion rule force-runs `.animate-skeleton-pulse` infinitely with `!important`, overriding a stated user preference | Deliberate and documented — a stopped skeleton reads as a broken box — but it is a behaviour decision and should be yours |

### Rejected after checking

| Claim | Finding |
| --- | --- |
| "The after-audit is desktop-only (85 records) and structurally cannot see `TopAppBar`, which is `md:hidden`" | **True of the run the reviewer read**, which was mid-capture. The completed run holds all three viewports (228 captures, 255 attempts). The underlying point stands and has been acted on: `TopAppBar` is mobile-only, so every heading claim about it was verified at 390px specifically |
| "One `/` desktop load showed a client-side exception" | The reviewer could not reproduce it in three attempts and did not count it. Neither do I: 0 console errors across 228 captured pages, before and after |
