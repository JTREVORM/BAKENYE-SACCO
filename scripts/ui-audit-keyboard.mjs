/**
 * Real keyboard traversal and overlap classification.
 *
 * Phase 2 checked structure (labels, heading order, focus-ring CSS) but never
 * pressed Tab. This drives the keyboard for real: it walks the focus order,
 * reads the computed outline on each stop, checks the skip link, opens and
 * dismisses the mobile drawer and a dialog with Escape, and looks for traps.
 *
 * It also classifies the overlapping-control findings the sweep reports, which
 * lump genuine collisions together with intentional overlays (a dialog over the
 * page, a badge on its button).
 *
 *   node scripts/ui-audit-keyboard.mjs [baseUrl]
 */
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';

const BASE = process.argv[2] ?? 'http://127.0.0.1:3000';
if (!['127.0.0.1', 'localhost'].includes(new URL(BASE).hostname)) throw new Error(`non-loopback: ${BASE}`);
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium';
const OUT = 'docs/ui-modernization/phase3';

const describe = () => {
  const a = document.activeElement;
  if (!a || a === document.body) return null;
  const s = getComputedStyle(a);
  const r = a.getBoundingClientRect();
  const name = (a.getAttribute('aria-label') || a.getAttribute('title') || (a.textContent || '').trim() || a.getAttribute('placeholder') || '').replace(/\s+/g, ' ').slice(0, 42);
  return {
    tag: a.tagName.toLowerCase(),
    name,
    outlineWidth: s.outlineWidth, outlineStyle: s.outlineStyle, outlineColor: s.outlineColor,
    boxShadow: (s.boxShadow || '').slice(0, 40),
    inViewport: r.top >= -1 && r.bottom <= innerHeight + 1 && r.width > 0 && r.height > 0,
    offscreen: r.width === 0 && r.height === 0,
    w: Math.round(r.width), h: Math.round(r.height),
  };
};

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const fonts = new Map();
async function makeCtx(w, h, touch) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  for (const host of ['https://fonts.googleapis.com/**', 'https://fonts.gstatic.com/**'])
    await c.route(host, async (route, req) => {
      const u = req.url();
      if (!fonts.has(u)) { try { const r = await fetch(u); fonts.set(u, { status: r.status, contentType: r.headers.get('content-type') ?? 'text/css', body: Buffer.from(await r.arrayBuffer()) }); }
        catch { fonts.set(u, { status: 504, contentType: 'text/plain', body: Buffer.from('') }); } }
      await route.fulfill(fonts.get(u));
    });
  return c;
}
async function signIn(page, id) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="identifier"]', id);
  await page.fill('input[type="password"]', 'AuditPass!2026');
  await Promise.all([page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 45_000 }).catch(() => {}), page.click('button[type="submit"]')]);
  await page.waitForLoadState('networkidle').catch(() => {});
  if (new URL(page.url()).pathname.startsWith('/login')) {
    throw new Error(`sign-in failed for ${id} — still on /login. Is the gateway up?`);
  }
  // Dismiss the once-per-sign-in install offer, the way a person would.
  //
  // Without this the probe measures the wrong thing and says so confidently:
  // the offer is a modal <dialog>, it takes focus, and every later reading of
  // document.activeElement is about the offer rather than about the control
  // under test. That is exactly how this probe came to report that the mobile
  // drawer does not restore focus after Escape, which it does. Dismissing it
  // here makes the probe measure the product instead of its own interference.
  await page.waitForTimeout(2200);
  if (await page.locator('dialog[open]').count()) {
    await page.locator('dialog[open] >> text=Not Now').click().catch(() => {});
    await page.waitForTimeout(400);
  }
}
/**
 * Does this control have a focus indicator a person can actually see?
 *
 * The first version of this asked whether an outline *existed*:
 *
 *   (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) ||
 *   /inset|rgb/.test(s.boxShadow || '')
 *
 * Both clauses pass an invisible indicator. `outline: 2px solid transparent`
 * satisfies the first. `rgba(0, 0, 0, 0) 0px 0px 0px 0px` — which is what a
 * computed `box-shadow: none` can serialise to — satisfies the second, because
 * the string happens to contain "rgb". An independent review demonstrated it
 * on the product: the staff header's global search computes to
 * `outline: solid 2px rgba(0, 0, 0, 0)`, its focused and unfocused screenshots
 * are pixel-identical, and this function returned true for it.
 *
 * That is the same mistake this phase wrote a long comment about in
 * `globals.css` — whether an outline can be SEEN is a different question from
 * whether it exists — committed in the very probe that was supposed to be
 * asking it. So now the alpha is read, and a fully transparent outline or
 * shadow counts as no ring at all.
 */
const isTransparent = (c) => {
  if (!c) return true;
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return false;
  const parts = m[1].split(',').map((x) => x.trim());
  return parts.length > 3 && Number(parts[3]) === 0;
};
const hasRing = (s) => {
  const outline =
    s.outlineStyle !== 'none' &&
    parseFloat(s.outlineWidth) > 0 &&
    !isTransparent(s.outlineColor);
  const shadow =
    !!s.boxShadow &&
    s.boxShadow !== 'none' &&
    /rgb/.test(s.boxShadow) &&
    !isTransparent(s.boxShadow.match(/rgba?\([^)]+\)/)?.[0]);
  return outline || shadow;
};

const results = { traversal: [], escape: [], overlaps: [], notes: [] };

// ---- 1. focus order and visible ring on the staff shell -------------------
{
  const c = await makeCtx(1440, 900, false); const p = await c.newPage();
  await signIn(p, 'audit.super_admin@test.invalid');
  await p.goto(`${BASE}/staff/members`, { waitUntil: 'domcontentloaded' });
  await p.waitForLoadState('networkidle').catch(() => {});
  await p.evaluate(() => document.body.focus());
  const stops = [];
  let noRing = 0, offscreen = 0;
  for (let i = 0; i < 40; i++) {
    await p.keyboard.press('Tab');
    const d = await p.evaluate(describe);
    if (!d) break;
    stops.push(d);
    if (!hasRing(d)) noRing++;
    if (d.offscreen) offscreen++;
  }
  console.log(`\n### Keyboard traversal — /staff/members @1440 (first ${stops.length} stops)`);
  stops.slice(0, 14).forEach((d, i) => console.log(`  ${String(i + 1).padStart(2)}. ${d.tag.padEnd(7)} ${hasRing(d) ? 'ring ' : 'NORING'} ${d.name || '(unnamed)'}`));
  console.log(`  … ${stops.length} stops reached; without a visible ring: ${noRing}; zero-size: ${offscreen}`);
  const first = stops[0];
  console.log(`  first stop: ${first ? `${first.tag} "${first.name}"` : 'none'} — ${/skip/i.test(first?.name || '') ? 'skip link OK' : 'NOT a skip link'}`);
  // Name the offenders. A count on its own tells you something is wrong and
  // not what, which is how two invisible focus rings sat in this report
  // unidentified while the number beside them was read as a pass.
  const ringless = stops.filter((d) => !hasRing(d)).map((d) => ({
    tag: d.tag, name: d.name, outline: `${d.outlineStyle} ${d.outlineWidth} ${d.outlineColor}`, boxShadow: (d.boxShadow || '').slice(0, 60),
  }));
  for (const r of ringless) console.log(`  NO VISIBLE RING: ${r.tag} "${r.name}" — outline ${r.outline}; shadow ${r.boxShadow}`);
  results.traversal.push({ route: '/staff/members', stops: stops.length, noRing, offscreen, first: first?.name, ringless });
  await c.close();
}
// ---- 2. Escape dismissal + focus return -----------------------------------
{
  const c = await makeCtx(390, 844, true); const p = await c.newPage();
  await signIn(p, 'audit.super_admin@test.invalid');
  await p.goto(`${BASE}/staff/members`, { waitUntil: 'domcontentloaded' });
  await p.waitForLoadState('networkidle').catch(() => {});
  await p.waitForTimeout(600);
  // The drawer's own "Close menu" button is earlier in the DOM than the
  // header's "Open menu", and it is hidden until the drawer opens — so
  // `.first()` on a loose selector picked a hidden control, clicked nothing,
  // and reported that the drawer would not open. Ask for the opener, and
  // require that it is visible.
  const menu = p.locator('button[aria-label="Open menu"]:visible').first();
  let opened = false;
  if (await menu.count()) {
    await menu.focus().catch(() => {});
    await menu.press('Enter').catch(() => {});
    await p.waitForTimeout(500);
    opened = await p.evaluate(() => !!document.querySelector('dialog[open][aria-label="Navigation"]'));
    await p.keyboard.press('Escape');
    await p.waitForTimeout(500);
    const stillOpen = await p.evaluate(() => !!document.querySelector('dialog[open][aria-label="Navigation"]'));
    const focusBack = await p.evaluate(() => {
      const a = document.activeElement;
      return a ? (a.getAttribute('aria-label') || a.tagName) : 'body';
    });
    console.log(`\n### Escape dismissal — mobile menu @390`);
    console.log(`  opened: ${opened} | closed by Escape: ${opened && !stillOpen} | focus after: ${focusBack}`);
    results.escape.push({ control: 'mobile menu', opened, closedByEscape: opened && !stillOpen, focusAfter: focusBack });
  } else {
    console.log('\n### Escape dismissal — no menu button found at 390');
  }
  await c.close();
}
// ---- 3. classify overlapping controls -------------------------------------
{
  const c = await makeCtx(1440, 900, false); const p = await c.newPage();
  await signIn(p, 'audit.member@test.invalid');
  for (const route of ['/', '/savings']) {
    await p.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded' });
    await p.waitForLoadState('networkidle').catch(() => {});
    await p.waitForTimeout(3200); // let the install prompt settle if it is coming
    const found = await p.evaluate(() => {
      const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,[role=button]';
      const vis = [...document.querySelectorAll(SEL)].filter((e) => {
        const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false;
        const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0;
      });
      const out = [];
      for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
        const a = vis[i], b = vis[j];
        if (a.contains(b) || b.contains(a)) continue;
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        const oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (ox <= 2 || oy <= 2) continue;
        const area = Math.min(ra.width * ra.height, rb.width * rb.height);
        if ((ox * oy) / area <= 0.25) continue;
        const inDialog = (e) => !!e.closest('dialog, [role=dialog]');
        const layered = (e) => { let n = e; while (n && n !== document.body) { const s = getComputedStyle(n);
          if (s.position === 'fixed' || s.position === 'absolute' || (s.zIndex !== 'auto' && +s.zIndex > 0)) return true; n = n.parentElement; } return false; };
        out.push({
          a: (a.textContent || a.getAttribute('aria-label') || a.tagName).trim().slice(0, 30),
          b: (b.textContent || b.getAttribute('aria-label') || b.tagName).trim().slice(0, 30),
          kind: inDialog(a) !== inDialog(b) ? 'dialog over page (intentional)'
              : inDialog(a) && inDialog(b) ? 'both inside a dialog'
              : layered(a) || layered(b) ? 'positioned overlay' : 'GENUINE COLLISION',
        });
      }
      return out;
    });
    console.log(`\n### Overlap classification — ${route} @1440: ${found.length} pair(s)`);
    const byKind = {};
    for (const f of found) byKind[f.kind] = (byKind[f.kind] || 0) + 1;
    for (const [k, v] of Object.entries(byKind)) console.log(`  ${String(v).padStart(3)}  ${k}`);
    found.filter((f) => f.kind === 'GENUINE COLLISION').slice(0, 6).forEach((f) => console.log(`       "${f.a}" ++ "${f.b}"`));
    results.overlaps.push({ route, total: found.length, byKind });
  }
  await c.close();
}
await browser.close();
await mkdir(OUT, { recursive: true });
await writeFile(`${OUT}/keyboard-and-overlaps.json`, JSON.stringify(results, null, 2));
console.log(`\nwritten: ${OUT}/keyboard-and-overlaps.json`);
