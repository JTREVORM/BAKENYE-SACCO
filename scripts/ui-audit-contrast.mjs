/**
 * Computed-contrast probe for the application chrome.
 *
 * Phase 2's verification measured overflow, heading order, labels and targets
 * and never measured colour on the chrome it was editing — which is exactly
 * where its worst regression was. This reads the colours the browser actually
 * painted: it composites translucent text over whatever is behind it, walks
 * ancestors for the real backdrop, and says plainly when an element sits on a
 * photograph or gradient where a single ratio cannot be computed.
 *
 *   node scripts/ui-audit-contrast.mjs [baseUrl]
 */
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';

const BASE = process.argv[2] ?? 'http://127.0.0.1:3000';
if (!['127.0.0.1', 'localhost'].includes(new URL(BASE).hostname)) {
  throw new Error(`Refusing a non-loopback target: ${BASE}`);
}
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium';
const OUT = 'docs/ui-modernization/phase3';

/** Runs in the page. `targets` is [label, selector, kind] triples. */
function measure(targets) {
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const parse = (s) => { const m = (s || '').match(/[\d.]+/g); return m ? m.slice(0, 4).map(Number) : null; };
  const flatten = (fg, bg) => (fg.length < 4 || fg[3] === 1 ? fg.slice(0, 3)
    : fg.slice(0, 3).map((c, i) => Math.round(c * fg[3] + bg[i] * (1 - fg[3]))));
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1]; return (hi + 0.05) / (lo + 0.05); };

  function backdrop(el) {
    let p = el, guard = 0;
    while (p && guard++ < 40) {
      const s = getComputedStyle(p);
      if (s.backgroundImage && s.backgroundImage !== 'none') return { image: s.backgroundImage.slice(0, 44) };
      const c = parse(s.backgroundColor);
      if (c && (c.length < 4 || c[3] === 1)) return { rgb: c.slice(0, 3) };
      if (c && c[3] > 0) {
        const under = backdrop(p.parentElement || document.body);
        if (under.rgb) return { rgb: flatten(c, under.rgb) };
        return under;
      }
      p = p.parentElement;
    }
    return { rgb: [255, 255, 255] };
  }

  const pick = (sel) => {
    try {
      if (sel.startsWith('text:')) {
        const re = new RegExp(sel.slice(5), 'i');
        return [...document.querySelectorAll('p,span,a,h1,h2,div,label')]
          .find((e) => e.children.length === 0 && re.test((e.textContent || '').trim()));
      }
      return document.querySelector(sel);
    } catch { return null; }
  };

  return targets.map(([label, sel, kind]) => {
    const el = pick(sel);
    if (!el) return { label, missing: true };
    const s = getComputedStyle(el);
    // For an input we want the placeholder colour, not the value colour.
    const fgStr = kind === 'placeholder' ? (getComputedStyle(el, '::placeholder').color || s.color) : s.color;
    const fg = parse(fgStr);
    const bd = backdrop(el);
    const fs = parseFloat(s.fontSize);
    const bold = parseInt(s.fontWeight, 10) >= 700;
    const large = fs >= 24 || (fs >= 18.66 && bold);
    const need = kind === 'ui' ? 3 : large ? 3 : 4.5;
    if (!bd.rgb) return { label, fg: fgStr, onImage: bd.image, fontSize: fs, need };
    const comp = flatten(fg, bd.rgb);
    const r = ratio(comp, bd.rgb);
    return { label, fg: fgStr, bg: `rgb(${bd.rgb.join(',')})`, fontSize: fs, ratio: +r.toFixed(2), need, pass: r >= need };
  });
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const fonts = new Map();
async function makeCtx(w, h, touch) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  for (const host of ['https://fonts.googleapis.com/**', 'https://fonts.gstatic.com/**'])
    await c.route(host, async (route, req) => {
      const u = req.url();
      if (!fonts.has(u)) {
        try { const r = await fetch(u); fonts.set(u, { status: r.status, contentType: r.headers.get('content-type') ?? 'text/css', body: Buffer.from(await r.arrayBuffer()) }); }
        catch { fonts.set(u, { status: 504, contentType: 'text/plain', body: Buffer.from('') }); }
      }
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
}

const all = [];
function show(title, rows) {
  console.log(`\n### ${title}`);
  for (const r of rows) {
    if (r.missing) { console.log(`  n/a     ${r.label} — not present`); continue; }
    if (r.onImage) { console.log(`  IMAGE   ${r.label.padEnd(42)} ${r.fg} over ${r.onImage} (needs ${r.need}:1 — not computable)`); continue; }
    console.log(`  ${(r.pass ? 'pass' : 'FAIL').padEnd(7)} ${r.label.padEnd(42)} ${String(r.ratio).padStart(6)}:1  needs ${r.need}   ${r.fg} on ${r.bg}`);
  }
  all.push({ title, rows });
}

const LOGIN = [
  ['field label (Member Number)', 'text:^Member Number or Phone'],
  ['identifier placeholder', 'input[name="identifier"]', 'placeholder'],
  ['hint: international phone', 'text:international phone'],
  ['Forgot Password link', 'text:^Forgot Password'],
  ['Sign In button label', 'button[type="submit"]'],
  ['Secure and Confidential body', 'text:industry-standard'],
  ['hero headline', 'h1'],
];
const CHROME_TARGETS = [
  ['sidebar active label', '[data-sidebar] nav a[aria-current="page"]'],
  ['sidebar active icon', '[data-sidebar] nav a[aria-current="page"] .material-symbols-outlined', 'ui'],
  ['sidebar inactive label', '[data-sidebar] nav a:not([aria-current])'],
  ['header search placeholder', '#staff-global-search', 'placeholder'],
  ['header user role', 'text:^Super Admin$'],
  ['page h1', 'h1'],
];

{
  const c = await makeCtx(1440, 900, false); const p = await c.newPage();
  await p.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1400);
  show('/login @1440', await p.evaluate(measure, LOGIN));
  await c.close();
}
{
  const c = await makeCtx(390, 844, true); const p = await c.newPage();
  await p.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1400);
  show('/login @390', await p.evaluate(measure, LOGIN));
  await c.close();
}
{
  const c = await makeCtx(1440, 900, false); const p = await c.newPage();
  await signIn(p, 'audit.super_admin@test.invalid');
  for (const route of ['/staff/admin', '/staff/members']) {
    await p.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded' });
    await p.waitForLoadState('networkidle').catch(() => {}); await p.waitForTimeout(400);
    show(`${route} @1440`, await p.evaluate(measure, CHROME_TARGETS));
  }
  await c.close();
}
await browser.close();

await mkdir(OUT, { recursive: true });
await writeFile(`${OUT}/contrast.json`, JSON.stringify(all, null, 2));
const fails = all.flatMap((s) => s.rows.filter((r) => r.pass === false).map((r) => ({ ...r, where: s.title })));
const onImage = all.flatMap((s) => s.rows.filter((r) => r.onImage).map((r) => ({ ...r, where: s.title })));
console.log('\n' + '='.repeat(72));
console.log(`computed failures: ${fails.length}`);
for (const f of fails) console.log(`  FAIL  ${f.where} — ${f.label}: ${f.ratio}:1 needs ${f.need}`);
console.log(`on an image or gradient (needs pixel sampling): ${onImage.length}`);
for (const f of onImage) console.log(`  IMG   ${f.where} — ${f.label}`);
