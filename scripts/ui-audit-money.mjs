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
import { moneyProbe as probe } from './lib/money-probe.mjs';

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



/**
 * Wait until the page has stopped moving.
 *
 * These dashboards stream their panels in through Suspense, so a fixed delay
 * is a guess that is sometimes wrong — and when it is wrong, the probe walks a
 * page whose layout is still changing underneath it. That produced occlusion
 * reports on `/staff/admin` that came and went between otherwise identical
 * runs: 2, then 1, then 0. A gate that answers differently each run is not a
 * gate, and the fault was the measurement moment, not the check.
 *
 * So: let the network go quiet, then watch the document height until it holds
 * still twice in a row before measuring anything.
 */
async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  let last = -1;
  let stable = 0;
  for (let i = 0; i < 40 && stable < 2; i += 1) {
    const h = await page.evaluate(() => document.documentElement.scrollHeight
      + (document.querySelector('.overflow-y-auto')?.scrollHeight ?? 0));
    stable = h === last ? stable + 1 : 0;
    last = h;
    await page.waitForTimeout(120);
  }
}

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
          await settle(page);
          const rows = await page.evaluate(probe);
          const bad = rows.filter((r) => r.clipped || r.split || r.tiny || r.escapesParent || r.escapesFrame || r.wrongDigits || r.needsEye || r.abbreviated);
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
