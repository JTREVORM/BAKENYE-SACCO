/**
 * Money legibility audit.
 *
 * A SACCO's screens exist to show amounts. An amount that is clipped ("UGX
 * 537…") or split from its currency ("UGX" on one line, the digits on the
 * next) is not a styling blemish: the first is unreadable and the second is
 * misreadable. Neither is visible to a contrast probe, a heading probe or an
 * overflow probe, because the box itself is fine — it is the *figure inside it*
 * that is wrong.
 *
 * So this walks every element whose own text is a UGX amount and asks three
 * questions of each:
 *
 *   clipped   — does the text overflow a box that hides it? (`scrollWidth`
 *               beyond `clientWidth` on a node that clips). This is the
 *               "UGX 537…" case and it is always a defect.
 *   split     — does the rendered text occupy more than one line box? Measured
 *               by range geometry, not by guessing from the string, because a
 *               wrap depends on the font actually in use.
 *   tiny      — is it rendered below 12px, where digits stop being reliably
 *               distinguishable at arm's length on a phone in sunlight?
 *
 * Read-only. Loopback only. It never signs money in or out; it signs in,
 * looks, and reports.
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'http://127.0.0.1:3000';
const OUT = process.argv[3] ?? 'docs/ui-modernization/phase3/money.json';

{
  const { hostname } = new URL(BASE);
  if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(hostname)) {
    throw new Error(`refusing to audit ${hostname}: this script is loopback-only, by assertion.`);
  }
}

const PASSWORD = process.env.AUDIT_PASSWORD ?? 'AuditPass!2026';

/** Routes worth asking about, per audience. */
const STAFF = ['/staff/admin', '/staff', '/staff/members', '/staff/transactions', '/staff/savings', '/staff/loans', '/staff/finance', '/staff/reports', '/staff/shares'];
const MEMBER = ['/', '/savings', '/loans', '/transactions', '/profile', '/statements', '/reports', '/shares'];

/** The widths a cashier or member actually holds. */
const WIDTHS = [
  { w: 320, h: 568, name: '320' },
  { w: 390, h: 844, name: '390' },
  { w: 768, h: 1024, name: '768' },
  { w: 1280, h: 800, name: '1280' },
  { w: 1440, h: 900, name: '1440' },
];

const probe = () => {
  // The whole string must be an amount and nothing else: an optional sign,
  // the currency, and grouped digits. A sentence that mentions an amount is
  // not a figure that can be 'split'.
  const MONEY_ONLY = /^[+-]?UGX\s?[\d,]+(\.\d+)?[KMB]?$/;
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    // Only leaf-ish nodes: an element whose own direct text carries the amount.
    // The element's own text must BE the amount, not merely contain one.
    //
    // An earlier version accepted any element whose text matched, which made
    // every card that holds a figure *and* a caption look like a split figure:
    // "UGX 104,568,166.69As at 01 Dec 2026" laid out on two lines is a card
    // doing its job, not a broken number. That over-reporting is the same
    // artefact class that produced phase 1's phantom clipped-text count, so
    // the rule here is strict: direct text nodes only, and nothing else of
    // substance inside.
    const own = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent)
      .join('')
      .trim();
    const whole = (el.textContent ?? '').trim();
    // Allowed: a bare node, or one whose children are purely presentational
    // spans that together spell the same amount (`Money` renders the compact
    // prefix that way).
    const text = own === whole ? own : (own === '' && el.children.length <= 2 && whole.length <= 14 ? whole : '');
    if (!text || text.length > 24 || !MONEY_ONLY.test(text)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;

    const fontSize = parseFloat(cs.fontSize);
    const lineHeight = parseFloat(cs.lineHeight) || fontSize * 1.3;

    // Line count by range geometry — what the browser actually laid out.
    //
    // Clustered with a tolerance, not counted by distinct rounded tops. "UGX"
    // and its digits are frequently laid out as two font runs with slightly
    // different ascents, so their client rects start a pixel or two apart on
    // the *same* line; and the compact form renders its prefix in a smaller
    // span whose rect is shorter still. Counting distinct tops called all of
    // those two-line, which survived `white-space: nowrap` and would have had
    // me "fixing" wraps that do not exist.
    let lines = 1;
    try {
      const r = document.createRange();
      r.selectNodeContents(el);
      const tops = Array.from(r.getClientRects())
        .filter((b) => b.width > 0 && b.height > 0)
        .map((b) => b.top)
        .sort((a, b) => a - b);
      const gap = Math.max(4, lineHeight * 0.6);
      lines = tops.length ? 1 : 1;
      for (let i = 1; i < tops.length; i += 1) if (tops[i] - tops[i - 1] > gap) lines += 1;
    } catch { /* leave at 1 */ }

    // What is measured is the TEXT'S INK, not the element's box.
    //
    // This is the correction that matters most in this file. An element with
    // `white-space: nowrap` keeps a box that fits neatly inside its parent
    // while the text itself sticks out of it, so every earlier version of this
    // walk — which compared `el.getBoundingClientRect()` against its clipping
    // ancestors — was structurally incapable of seeing the defect it exists to
    // find. It passed three real digit losses: a member's savings reading
    // `UGX 426,00` on /profile at 320px, the share price reading `UGX 10,00`
    // on /staff/shares at 768px, and a hero figure thrown out of its panel.
    // An independent review found all three at routes and widths this probe
    // already covered. `Range.getBoundingClientRect()` is the ink.
    //
    // And loss does not require an `overflow` property. On /profile nothing
    // clipped anything: the next tile in the row is opaque and later in paint
    // order, so it simply painted over the final digit. So this asks three
    // questions, not one.
    const range = document.createRange();
    range.selectNodeContents(el);
    const ink = range.getBoundingClientRect();

    let clipped = false;
    let reason = null;

    // Is anything between here and the document able to scroll sideways? If
    // so the reader can reach the text and none of the tests below apply.
    // Checked FIRST, because the member statement's table lives in a real
    // horizontal scroller: its cells sit well past the viewport edge and are
    // perfectly reachable, and a past-the-viewport test that ran before this
    // one called six of them lost.
    let reachableByScrolling = false;
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      const ncs = getComputedStyle(node);
      if (/auto|scroll/.test(ncs.overflowX) && node.scrollWidth - node.clientWidth > 1) {
        reachableByScrolling = true;
        break;
      }
    }

    // (a) past the viewport — the glyphs are not drawn at all.
    const docW = document.documentElement.clientWidth;
    if (!reachableByScrolling && ink.right > docW + 1 && document.documentElement.scrollWidth <= docW + 1) {
      clipped = true; reason = 'past the viewport edge';
    }

    // (b) cut by an ancestor that clips.
    if (!clipped && !reachableByScrolling) {
      for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
        const ncs = getComputedStyle(node);
        if (/auto|scroll/.test(ncs.overflowX)) break; // reachable by scrolling
        const clips = /hidden|clip/.test(ncs.overflowX) || ncs.textOverflow === 'ellipsis';
        if (!clips) continue;
        const box = node.getBoundingClientRect();
        if (ink.right > box.right + 1 || ink.left < box.left - 1) {
          clipped = true; reason = 'cut by a clipping ancestor';
        }
        break;
      }
    }

    // (c) painted over by an opaque element that comes later. No overflow
    //     property is involved; the digit is simply covered up.
    if (!clipped && !reachableByScrolling && ink.right > el.getBoundingClientRect().right + 1) {
      const probeX = Math.min(ink.right - 2, docW - 1);
      const probeY = ink.top + ink.height / 2;
      const top = document.elementFromPoint(probeX, probeY);
      if (top && !el.contains(top) && top !== el) {
        const tcs = getComputedStyle(top);
        const bgc = tcs.backgroundColor || '';
        const alpha = (bgc.match(/rgba?\(([^)]+)\)/)?.[1]?.split(',')[3] ?? '1').trim();
        if (bgc && !/rgba\(0, 0, 0, 0\)/.test(bgc) && Number(alpha) > 0.5) {
          clipped = true; reason = 'painted over by an opaque sibling';
        }
      }
    }

    // Overflowing a parent without losing a digit is worth knowing too, but it
    // is not the same defect and is reported separately.
    const parent = el.parentElement?.getBoundingClientRect();
    const escapes = parent && !reachableByScrolling ? Math.round(ink.right - parent.right) : 0;

    out.push({
      text: text.slice(0, 40),
      tag: el.tagName.toLowerCase(),
      cls: (el.getAttribute('class') ?? '').slice(0, 70),
      fontSize: Math.round(fontSize * 10) / 10,
      lines,
      clipped,
      reason,
      escapesParent: escapes > 1 ? escapes : 0,
      split: lines > 1,
      tiny: fontSize < 12,
    });
  }
  // One row per distinct text+class, so a 143-row ledger does not drown the report.
  const seen = new Map();
  for (const r of out) {
    const k = `${r.cls}|${r.clipped}|${r.split}|${r.tiny}`;
    if (!seen.has(k)) seen.set(k, { ...r, count: 1 });
    else seen.get(k).count += 1;
  }
  return [...seen.values()];
};

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const report = [];

  for (const audience of [
    { who: 'audit.super_admin@test.invalid', routes: STAFF, label: 'staff' },
    { who: 'audit.member@test.invalid', routes: MEMBER, label: 'member' },
  ]) {
    for (const { w, h, name } of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
      await page.fill('input[name="identifier"]', audience.who);
      await page.fill('input[type="password"]', PASSWORD);
      await Promise.all([
        page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 45000 }).catch(() => {}),
        page.click('button[type="submit"]'),
      ]);
      if (new URL(page.url()).pathname.startsWith('/login')) {
        throw new Error(`sign-in failed for ${audience.who} — still on /login. Is the gateway up?`);
      }
      await page.waitForTimeout(1200);
      // The once-per-sign-in install offer would sit over every measurement.
      if (await page.locator('dialog[open]').count()) {
        await page.locator('dialog[open] >> text=Not Now').click().catch(() => {});
        await page.waitForTimeout(300);
      }

      for (const route of audience.routes) {
        try {
          await page.goto(BASE + route, { waitUntil: 'domcontentloaded' });
          await page.waitForTimeout(1300);
          const rows = await page.evaluate(probe);
          const bad = rows.filter((r) => r.clipped || r.split || r.tiny || r.escapesParent);
          report.push({ audience: audience.label, width: name, route, amounts: rows.length, defects: bad });
          const flag = bad.length ? `${bad.length} DEFECT` : 'ok';
          console.log(`${audience.label} @${name} ${route.padEnd(22)} ${String(rows.length).padStart(3)} amounts  ${flag}`);
        } catch (e) {
          report.push({ audience: audience.label, width: name, route, error: String(e).slice(0, 120) });
          console.log(`${audience.label} @${name} ${route.padEnd(22)} error`);
        }
      }
      await ctx.close();
    }
  }

  const { writeFileSync } = await import('node:fs');
  writeFileSync(OUT, JSON.stringify(report, null, 2));
  const total = report.reduce((n, r) => n + (r.defects?.length ?? 0), 0);
  console.log(`\n${total} money-legibility defect groups across ${report.length} page loads → ${OUT}`);
  await browser.close();
}

run();
