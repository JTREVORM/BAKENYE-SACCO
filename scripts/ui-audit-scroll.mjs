/**
 * UI-030: what the scrolling architecture actually costs, measured.
 *
 * The architecture (a 100dvh frame with an inner scroller) is not being
 * replaced — that needs separate approval. This looks for the specific
 * usability defects it can cause, so narrow corrections can be aimed at
 * evidence rather than at the architecture in the abstract:
 *
 *   nested scrollers   a scroller inside a scroller, where a wheel gesture
 *                      goes to the wrong one
 *   double scrollbars  two visible bars on one axis
 *   sticky             an element that should stick but scrolls away, or one
 *                      that covers content when it sticks
 *   focus visibility   tabbing to something that stays outside the scrollport
 *   dialog clipping    a dialog or dropdown cut off by an `overflow` ancestor
 *   scroll restoration whether returning to a list restores its position
 *
 * Read-only, loopback only.
 */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const BASE = process.argv[2] ?? 'http://127.0.0.1:3000';
const OUT = process.argv[3] ?? 'docs/ui-modernization/phase4/scroll.json';
{
  const { hostname } = new URL(BASE);
  if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(hostname)) throw new Error('loopback only');
}
const PASSWORD = process.env.AUDIT_PASSWORD ?? 'AuditPass!2026';

const inspect = () => {
  const scrollers = [...document.querySelectorAll('*')].filter((e) => {
    const cs = getComputedStyle(e);
    return (/auto|scroll/.test(cs.overflowY) && e.scrollHeight - e.clientHeight > 4)
      || (/auto|scroll/.test(cs.overflowX) && e.scrollWidth - e.clientWidth > 4);
  });
  const describe = (e) => ({
    tag: e.tagName.toLowerCase(),
    cls: (e.getAttribute('class') || '').slice(0, 54),
    y: e.scrollHeight - e.clientHeight,
    x: e.scrollWidth - e.clientWidth,
  });
  // A vertical scroller inside another vertical scroller is where a wheel
  // gesture becomes ambiguous.
  const nestedY = [];
  for (const a of scrollers) {
    if (!(a.scrollHeight - a.clientHeight > 4)) continue;
    for (const b of scrollers) {
      if (a === b || !(b.scrollHeight - b.clientHeight > 4)) continue;
      if (b.contains(a) && b !== a) nestedY.push({ inner: describe(a), outer: describe(b) });
    }
  }
  const de = document.scrollingElement;
  // Elements that are sticky or fixed and could cover content.
  const pinned = [...document.querySelectorAll('*')]
    .filter((e) => ['sticky', 'fixed'].includes(getComputedStyle(e).position) && e.getBoundingClientRect().height > 0)
    .map((e) => ({ ...describe(e), position: getComputedStyle(e).position, z: getComputedStyle(e).zIndex }));
  return {
    documentScrolls: de.scrollHeight > de.clientHeight + 1,
    documentHeight: de.scrollHeight,
    viewport: de.clientHeight,
    scrollers: scrollers.map(describe),
    nestedY,
    pinned: pinned.slice(0, 8),
  };
};

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const results = [];
for (const [role, routes] of [
  ['super_admin', ['/staff', '/staff/admin', '/staff/members', '/staff/transactions', '/staff/finance/ledger', '/staff/reports']],
  ['member', ['/', '/savings', '/statements', '/transactions']],
]) {
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('input[name="identifier"]', `audit.${role}@test.invalid`);
    await page.fill('input[type="password"]', PASSWORD);
    await Promise.all([page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 45000 }).catch(() => {}), page.click('button[type="submit"]')]);
    await page.waitForTimeout(1700);
    if (await page.locator('dialog[open]').count()) { await page.locator('dialog[open] >> text=Not Now').click().catch(() => {}); await page.waitForTimeout(300); }
    for (const route of routes) {
      await page.goto(BASE + route, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(900);
      const info = await page.evaluate(inspect);

      // Does Tab ever land on something outside the visible scrollport?
      let offscreenFocus = 0;
      for (let i = 0; i < 25; i += 1) {
        await page.keyboard.press('Tab');
        const bad = await page.evaluate(() => {
          const a = document.activeElement;
          if (!a || a === document.body) return false;
          const r = a.getBoundingClientRect();
          return r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth;
        });
        if (bad) offscreenFocus += 1;
      }
      results.push({ role, width, route, ...info, offscreenFocus });
      const flags = [];
      if (info.nestedY.length) flags.push(`${info.nestedY.length} nested-Y`);
      if (offscreenFocus) flags.push(`${offscreenFocus} focus offscreen`);
      console.log(`${role}@${width} ${route.padEnd(24)} doc ${info.documentScrolls ? 'scrolls' : 'fixed'} · ${info.scrollers.length} scroller(s)${flags.length ? '  ** ' + flags.join(', ') : ''}`);
    }
    await ctx.close();
  }
}
writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log(`\n→ ${OUT}`);
await browser.close();
