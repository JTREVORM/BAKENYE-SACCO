/**
 * Human confirmation for monetary figures the probe cannot settle.
 *
 * The occlusion check is non-deterministic on this product: three identical
 * runs disagree about the same figure. The governing rule is that such a
 * finding must not be waved away as an artefact and must not be called clean
 * because a geometric probe passed. It has to be looked at.
 *
 * So this takes every `needsEye` row the money gate produced, puts the figure
 * in a measurable position on screen, crops a screenshot tightly around it,
 * and records what the DOM says the value is beside the image — so the visible
 * value can be compared against the expected one by eye, and the disposition
 * written down.
 *
 * Output: one PNG per figure plus a ledger JSON. Read-only, loopback only.
 */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const BASE = process.argv[2] ?? 'http://127.0.0.1:3000';
const GATE = process.argv[3] ?? 'docs/ui-modernization/phase4/money-gate.json';
const OUTDIR = process.argv[4] ?? 'docs/ui-modernization/phase4/evidence/confirm';
{
  const { hostname } = new URL(BASE);
  if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(hostname)) {
    throw new Error(`refusing to audit ${hostname}: loopback-only, by assertion.`);
  }
}
const IDS = { staff: 'audit.super_admin@test.invalid', member: 'audit.member@test.invalid' };
const PASSWORD = process.env.AUDIT_PASSWORD ?? 'AuditPass!2026';

const rows = JSON.parse(readFileSync(GATE, 'utf8'));
const wanted = [];
for (const page of rows) {
  for (const d of page.defects ?? []) {
    if (!d.needsEye) continue;
    wanted.push({ audience: page.audience, width: page.width, route: page.route, text: d.text, why: d.eyeReason });
  }
}
// De-duplicate: the same figure at the same place needs looking at once.
const seen = new Set();
const todo = wanted.filter((w) => {
  const k = `${w.audience}|${w.width}|${w.route}|${w.text}`;
  if (seen.has(k)) return false;
  seen.add(k);
  return true;
});

if (todo.length === 0) {
  console.log('No figures awaiting human confirmation.');
  process.exit(0);
}
mkdirSync(OUTDIR, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const ledger = [];

for (const item of todo) {
  const ctx = await browser.newContext({ viewport: { width: Number(item.width), height: 900 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('input[name="identifier"]', IDS[item.audience]);
    await page.fill('input[type="password"]', PASSWORD);
    await Promise.all([
      page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 45000 }).catch(() => {}),
      page.click('button[type="submit"]'),
    ]);
    if (new URL(page.url()).pathname.startsWith('/login')) throw new Error('sign-in failed');
    await page.waitForTimeout(1800);
    if (await page.locator('dialog[open]').count()) {
      await page.locator('dialog[open] >> text=Not Now').click().catch(() => {});
      await page.waitForTimeout(400);
    }
    await page.goto(BASE + item.route, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(1500);

    const box = await page.evaluate((text) => {
      for (const el of document.querySelectorAll('span,p,dd,td,div,h1,h2,h3')) {
        const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
        if (own !== text) continue;
        if (el.getClientRects().length === 0) continue;
        el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
        const r = el.getBoundingClientRect();
        return { x: Math.max(r.left - 24, 0), y: Math.max(r.top - 24, 0), width: Math.min(r.width + 48, window.innerWidth), height: r.height + 48, domText: el.textContent.trim() };
      }
      return null;
    }, item.text);

    const slug = `${item.audience}-${item.width}-${item.route.replace(/\//g, '_')}-${item.text.replace(/[^\dA-Za-z]/g, '')}`.slice(0, 90);
    const file = `${OUTDIR}/${slug}.png`;
    if (box) {
      await page.screenshot({ path: file, clip: { x: box.x, y: box.y, width: Math.max(box.width, 80), height: Math.max(box.height, 40) } });
    } else {
      await page.screenshot({ path: file });
    }
    ledger.push({ ...item, domText: box?.domText ?? null, screenshot: file, disposition: 'AWAITING HUMAN INSPECTION' });
    console.log(`captured  ${item.audience}@${item.width} ${item.route}  "${item.text}"  -> ${file}`);
  } catch (e) {
    ledger.push({ ...item, error: String(e).slice(0, 120), disposition: 'CAPTURE FAILED' });
    console.log(`FAILED    ${item.route} "${item.text}" — ${String(e).slice(0, 80)}`);
  } finally {
    await ctx.close();
  }
}
writeFileSync(`${OUTDIR}/ledger.json`, JSON.stringify(ledger, null, 2));
console.log(`\n${ledger.length} figure(s) captured for inspection → ${OUTDIR}/ledger.json`);
await browser.close();
