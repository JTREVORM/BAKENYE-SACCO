# Phase 3 handover — application shell, navigation and layout architecture

Branch `ui-modernization` · baseline `8e48c82` · head `68cfb9b` · pushed · not merged, not deployed.

---

## 1. Phase objective

Modernize the application shell, navigation and layout architecture. Resolve MAJOR-02 (the
sign-in screen's separate visual language) visually. Reassess UI-029 (the gold rail marker and
the hero kicker) and resolve it visually, redesigning where justified **without removing
meaningful information**. Preserve the existing branding and the professional
financial-management identity. And, before any further redesign, **correct the visual
verification weakness reported in Phase 2**.

## 2. Skills actually loaded and used

Loaded and read in this session: `impeccable:impeccable`, `taste-skill:taste-skill`,
`emil:emil-design-eng`, `mattpocock-skills:diagnosing-bugs`.

`diagnosing-bugs` was the one that earned its place. Applied to a reported focus-restoration
defect, its "build a red-capable loop before you hypothesise" discipline showed the reported
defect did not exist — and the instrumentation it demanded exposed a *different*, real latent
flaw in my own hook.

`taste-skill` was deliberately **not** applied as a build method. It is a Persuade-mode
marketing-site playbook; this is an Operate-mode back office where a cashier serves a queue.
Saying so because the governance forbids naming a skill that was not genuinely used, and equally
forbids pretending a mismatched one was followed.

Not available, and not pretended: `/mattpocock-skills:ask-matt` and
`/mattpocock-skills:setup-matt-pocock-skills` are **not installed** (verified with `ListSkills`).

## 3. The Phase 2 verification weakness, corrected

Phase 2 measured the DOM and produced screenshots **without examining them**. Both MAJOR
regressions its reviewer found were invisible to DOM measurement, because DOM measurement never
resolves a colour against what is actually behind it.

Three instruments were built to close that, and all three were run:

| Instrument | What it answers |
| --- | --- |
| `scripts/ui-audit-contrast.mjs` | computed contrast, compositing translucency, declining to guess on gradients |
| `scripts/ui-audit-pixel-contrast.mjs` | **the gradients themselves**, from rendered pixels |
| `scripts/ui-audit-keyboard.mjs` | real `Tab`, real `Escape`, overlaps classified not counted |

And then the thing none of them substitute for: screens were **opened and read**. About 25 of
255 captures, listed route by route in `VERIFICATION.md`.

It paid out immediately. The single worst defect of this phase — an invisible focus ring on the
navigation rail — was found by looking at a screenshot, on a surface the keyboard probe had just
reported as clean.

## 4. Work completed

| | |
| --- | --- |
| **MAJOR-02 resolved** | `/login` re-tokenised in `login.module.css` only. Every text pair meets its floor at 1440 and 390 (lowest 4.84:1). No change to the form, its action, its fields, its redirect or any auth code |
| **UI-029 resolved** | Gold rail marker **stays** — two dashboard modules draw and depend on it, and removing it once produced gold-on-gold at 1.16:1 on five staff screens. Hero kicker **keeps its words**, changes shape to the pill the heroes already use for metadata |
| **UI-042 fixed (MAJOR by impact)** | Money is no longer clipped or split from its currency |
| **UI-043 fixed (MAJOR)** | A focus ring that can be seen on the navy chrome |
| **UI-041, 044, 045, 046, 047 fixed (MINOR)** | Table edge treatment, filter-row collision, duplicated crest, statement money columns, install-offer timing |
| **UI-030 evaluated, not changed (MAJOR)** | Written up for your decision |
| **WCAG 2.4.1** | A skip link on both shells |
| **A latent hook bug fixed** | The drawer removed its `close` listener before calling `dialog.close()`, so focus restoration could never run |

## 5. Files modified

25 files, +1,087 / −86. Four are new verification scripts; `SkipLink.tsx` is new. The rest are
presentation: three layout components, three UI primitives/modules, two browsers, the statement,
four staff panels, `globals.css`, and `login.module.css`.

## 6. Before-and-after evidence

`docs/ui-modernization/phase3/shots/` — `shell/` (before), `after/`, `states/`. Plus the full
255-capture matrix in `docs/ui-modernization/screenshots/phase3/`, directly comparable with
Phase 1's `before/` and Phase 2's `after/`.

## 7–9. Verification, tests, minor issues

See `VERIFICATION.md` for the complete record. Headlines: typecheck, lint, build clean · money
23/23 · phone 36/36 · responsive 45/45 · functional 24/24 · 255 captures with 0 console errors
and no route lost · pixel-sampled contrast 0 failures · authentication 5/5 by hand.

## 10. Outstanding issues requiring your approval

1. **UI-030 — the shell scrolls an inner pane, not the document (MAJOR).** Measured again at
   390×844: `/staff` holds 5,870px in a 779px pane; the document never scrolls on any
   authenticated route. Costs Android Chrome's collapsing URL bar — about 80px — on every member
   screen, every day. Changing it reaches every route, the `ScrollArea` pager, the `fixed` member
   top bar and the drawer. **Recommendation: do it, as its own authorized phase.**
2. **UI-036 / the approved dashboard chrome (MAJOR, inherited).** `StaffDashboard.module.css`
   lines 31/33/35 set `white-space: normal` on the finance figures, which is why one split
   survives on `/staff/finance` at 320px. The same files orphan `Panel`'s heading change. Both
   need the same decision: may the approved chrome be edited?
3. **UI-048 — sign-out asymmetry (INF).** The member rail has **Sign out**; staff must find it in
   the header dropdown, and the staff mobile drawer has none. Adding an auth control to the staff
   rail sits close enough to §12 that it is yours, not mine.
4. **UI-047 — the install offer takes the screen after every sign-in.** I made it wait while a
   field has focus. Whether it should appear at all on a *staff* sign-in is a product decision.

## 11. Limitations and blockers

- **`numbering-check` could not run.** This session's isolated stack has no `doc_counters`
  relation. Recorded as **BLOCKED, not a pass**. `scripts/numbering-check.mjs` and all of
  `supabase/` are byte-identical to the baseline, so nothing this phase changed is in its scope.
- **Visual inspection covered ~25 of 255 captures.** The rest are covered by measurement. Stated
  as a proportion rather than implied as complete.
- The money probe covers 8 routes per audience at 5 widths, not all 76 routes.
- One split figure remains, inside the protected chrome.
- An 11px `UGX 104.6M` chart axis label on `/staff/finance` is below the 12px floor. Conventional
  for a chart axis; recorded rather than silently exempted.

## 12. Protected boundaries

`git diff 8e48c82..HEAD --name-only` contains **no** path under `supabase/`, `src/app/actions/`,
`src/lib/supabase/`, `src/types/`, `src/middleware.ts`, `next.config.ts`, `vercel.json` or
`.github/`. `money.ts`, `auth.ts`, `rbac.ts`, `actions/**`, `tailwind.config.ts` and
`numbering-check.mjs` are **byte-identical**. Nothing in Phase 3 §12 was touched; the sign-in
work was a stylesheet.

## 13. Synthetic data only

Every check ran against the repository's own seed on a disposable local stack. Every script
asserts loopback-only. No real member record was used, and no hosted project was contacted.

## 14. Corrections I made to my own work

Recorded because the governance forbids disguising them, and because each one would otherwise
have become a false claim in this report.

| What I got wrong | How it was caught | Correction |
| --- | --- | --- |
| Made `Money` non-breaking, which turned wraps into **clipping** on four routes | the route-wide sweep | fixed, and the probe taught to see it |
| Money probe accepted any element *containing* an amount — 123 "defects" | triaging before acting | direct text nodes only; honest baseline 13 |
| Money probe counted line boxes by distinct rounded tops | figures that *could not* wrap reported as wrapped | cluster with tolerance |
| Money probe asked only the element whether it clipped | missed a real regression | ask the ancestors, geometrically |
| Pixel probe took the 92nd percentile as the text colour | called white-on-navy **1.03:1** | classify against the computed colour |
| Pixel probe classified by declared colour | translucent text inconclusive | composite over the ground first |
| Keyboard probe never dismissed the install offer | reported the *offer's* focus and overlaps as the product's | dismiss it, as a person would |
| Keyboard probe's `.first()` clicked the drawer's hidden Close button | concluded the drawer would not open | ask for the opener, require visible |
| Claimed mobile tiles cost ~300px | read off a 2× screenshot | measured: **149px**. Withdrawn |
| A 56px edge fade dimmed the last digits of `UGX 76,666.67` | looking at it | narrowed to 20px |

## 15. Independent adversarial review (§18)

**Commissioned, run, and it returned FAIL — correctly.** Full record in
`INDEPENDENT-REVIEW.md`.

It found that the blanket `whitespace-nowrap` I put on `Money` made three callers overflow
instead of wrap. Two of them **lost a digit from a monetary figure on screen**: a member's own
savings read `UGX 426,00` on `/profile` at 320px, and the share price read `UGX 10,00` on
`/staff/shares` at 768px. Under this project's own classification that is a financial
inaccuracy — CRITICAL.

It also found that **my own money probe reported all three as clean**, because it measured the
element's box rather than the text's ink; and that `hasRing` in the keyboard probe passed a
*fully transparent* focus ring, which it demonstrated on the staff global search by showing its
focused and unfocused screenshots were pixel-identical.

I verified every one of those myself before acting, fixed all of them, fixed both instruments,
and re-measured. **Zero clipped figures** across 85 page loads; **zero controls without a visible
ring**; all gates re-run green. The review's first run also died on a rate limit and was resumed
— the second run is the one reported, and it is the thorough one this phase needed.

## 16. Git

Branch `ui-modernization`, pushed. Working tree clean. **Not merged. Not deployed. No pull
request. Phase 4 not started.**

## 17. Verdict: **CONDITIONAL PASS**

Not a PASS, and I want to be exact about why.

The phase's own work holds up: the shell, navigation, skip link, drawer focus management, KPI
container queries, edge fades, the sign-in resolution and the rail focus ring were all attacked
by an independent reviewer who tried and failed to break them. No protected file was touched.
Every gate is green.

But the review found two CRITICAL defects that I introduced and that my instruments passed, and
a phase whose stated premise is "measurement without looking misses what matters" proved that
premise *on itself*. They are fixed and re-verified — but a verdict should reflect how the phase
went, not only where it ended. It is conditional on:

1. **UI-030 (MAJOR)** — the scroll architecture, evaluated and left for your decision.
2. **UI-036 / the approved dashboard chrome (MAJOR)** — may it be edited? One split figure and
   the panel heading sizes both wait on that answer.
3. **`numbering-check` is BLOCKED**, not passed — it cannot run against this session's stack.
4. **UI-048** — the staff/member sign-out asymmetry, which touches §12 and is yours.

If you would rather I close items 1 and 2 before Phase 4, say so and I will treat them as the
next authorized scope.

**Stopping here. No Phase 4 work has begun.**
