/**
 * Phase-to-phase comparison of the audit harness's own measurements.
 *
 *   node scripts/ui-audit-compare.mjs before after
 *
 * Reads two `report.json` files written by `scripts/ui-audit-capture.mjs` and
 * prints what moved, per viewport. Three measurements need an exclusion before
 * they mean anything, each established by inspecting what they matched:
 * `clipped` counts Material Symbols line-box overshoot and `sr-only` boxes,
 * both of which clip by design; and the tap-target counts include inline text
 * links, which WCAG 2.5.8 exempts.
 */
import { readFileSync, existsSync } from 'node:fs';

const [a = 'before', b = 'after'] = process.argv.slice(2);
const load = (n) => {
  const p = `docs/ui-modernization/screenshots/${n}/report.json`;
  if (!existsSync(p)) throw new Error(`missing ${p}`);
  return JSON.parse(readFileSync(p, 'utf8')).filter((x) => x.outcome === 'rendered' && x.probe && !x.probe.probeError);
};
const A = load(a), B = load(b);

const isIcon = (e) => /material-symbols-outlined/.test(e.el);
// An `sr-only` element is a 1px clipping box by definition — that is how the
// technique hides it from sight while leaving it to a screen reader. Counting
// one as clipped text is a bug in the metric, not a defect in the page.
const isSrOnly = (e) => /\.sr-only/.test(e.el);
const exempt = (e) => /\.sr-only/.test(e.el) || (/^a\./.test(e.el) && e.h <= 18);

const METRICS = {
  'routes measured':            () => 1,
  'page horizontal overflow':   (p) => (p.pageOverflow ? 1 : 0),
  'elements overflowing':       (p) => p.overflowing.length,
  'heading-level skips':        (p) => p.headingOrder.length,
  'pages with != 1 <h1>':       (p) => (p.h1Count === 1 ? 0 : 1),
  'inputs without a label':     (p) => p.unlabelledInputs.length,
  'buttons without a name':     (p) => p.unnamedButtons.length,
  'images without alt':         (p) => p.noAlt.length,
  'broken images':              (p) => p.brokenImages.length,
  'duplicate element ids':      (p) => p.duplicateIds.length,
  'tap targets <24px (real)':   (p) => p.tinyTargets.filter((e) => !exempt(e)).length,
  'overlapping controls':       (p) => p.overlaps.length,
  'text clipping (real)':       (p) => p.clipped.filter((e) => !isIcon(e) && !isSrOnly(e)).length,
  'console errors':             (p, x) => x.consoleErrors.length,
};

const sum = (rows, fn) => rows.reduce((s, x) => s + fn(x.probe, x), 0);
const views = ['desktop', 'tablet', 'mobile'];

console.log(`\n${a} -> ${b}\n`);
const w = 28;
console.log('metric'.padEnd(w) + views.map((v) => v.padStart(18)).join(''));
console.log('-'.repeat(w + 54));
for (const [name, fn] of Object.entries(METRICS)) {
  const cells = views.map((v) => {
    const x = sum(A.filter((r) => r.viewport === v), fn);
    const y = sum(B.filter((r) => r.viewport === v), fn);
    const d = y - x;
    const mark = d === 0 ? '' : d < 0 ? ` (${d})` : ` (+${d})`;
    return `${x} -> ${y}${mark}`.padStart(18);
  });
  console.log(name.padEnd(w) + cells.join(''));
}

// Any route that rendered before and does not now is a functional regression.
const key = (r) => `${r.viewport}|${r.path}`;
const had = new Set(A.map(key)), has = new Set(B.map(key));
const lost = [...had].filter((k) => !has.has(k));
const gained = [...has].filter((k) => !had.has(k));
console.log(`\nroutes that rendered before and do not now: ${lost.length}`);
for (const k of lost.slice(0, 20)) console.log(`  LOST ${k}`);
console.log(`routes that render now and did not before: ${gained.length}`);
for (const k of gained.slice(0, 10)) console.log(`  NEW  ${k}`);
