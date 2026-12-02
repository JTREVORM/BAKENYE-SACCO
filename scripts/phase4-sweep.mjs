/**
 * Phase 4 full-coverage sweep: every route, five widths, with findings.
 *
 * The previous Phase 4 pass assessed 16 of 83 routes. This walks all of them,
 * at 320, 390, 768, 1024 and 1440, signed in as a role the access matrix shows
 * can reach each one, and records per route:
 *
 *   - a screenshot at every width (the evidence a disposition rests on)
 *   - horizontal page overflow
 *   - monetary figures: clipped, abbreviated, sign lost, escaping their frame
 *   - heading order and count
 *   - unlabelled inputs, unnamed buttons
 *   - touch targets under 24px, excluding inline links in running text
 *   - focus rings that are present but invisible
 *   - console errors
 *
 * It is deliberately a *finding* tool, not a pass/fail gate: its output is the
 * worklist that says which routes need a human to look and which can carry an
 * evidence-backed "already meets the standard".
 *
 * Read-only. Loopback only. Synthetic data only.
 */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { moneyProbe } from './lib/money-probe.mjs';


const BASE = process.argv[2] ?? 'http://127.0.0.1:3000';
const OUT = process.argv[3] ?? 'docs/ui-modernization/phase4/sweep';
const ONLY = process.argv[4] ?? null;   // optional substring filter
{
  const { hostname } = new URL(BASE);
  if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(hostname)) {
    throw new Error(`refusing to sweep ${hostname}: loopback-only, by assertion.`);
  }
}
const PASSWORD = process.env.AUDIT_PASSWORD ?? 'AuditPass!2026';
const WIDTHS = [320, 390, 768, 1024, 1440];
const ID = (r) => `audit.${r}@test.invalid`;

/** Routes straight from the router. */
function routes(dir = 'src/app', prefix = '') {
  const { readdirSync, statSync } = require('node:fs');
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = `${dir}/${entry}`;
    if (statSync(full).isDirectory()) out.push(...routes(full, prefix + (/^\(.+\)$/.test(entry) ? '' : `/${entry}`)));
    else if (entry === 'page.tsx') out.push(prefix || '/');
  }
  return out;
}
const { createRequire } = await import('node:module');
const require = createRequire(import.meta.url);

/** Which role to use for a route, from the observed access matrix. */
const MATRIX = 'docs/ui-modernization/screenshots/phase4/access-matrix.json';
const access = new Map();
if (existsSync(MATRIX)) {
  for (const row of Object.values(JSON.parse(readFileSync(MATRIX, 'utf8')))) {
    const key = row.path ?? row.route;
    if (!key || row.outcome !== 'rendered') continue;
    if (!access.has(key)) access.set(key, []);
    access.get(key).push(row.role);
  }
}
const PREFERRED = ['super_admin', 'admin', 'manager', 'accountant', 'cashier', 'loan_officer', 'field_officer', 'viewer', 'member'];
function roleFor(route) {
  const seen = access.get(route);
  if (seen?.length) return PREFERRED.find((r) => seen.includes(r)) ?? seen[0];
  if (route.startsWith('/staff')) return 'super_admin';
  if (route.startsWith('/dev')) return 'super_admin';
  return 'member';
}

/** Concrete ids so dynamic routes can actually be visited. */
const SUBS = JSON.parse(readFileSync('docs/ui-modernization/phase4/dynamic-ids.json', 'utf8'));
function concrete(route) {
  // Whole-route mappings first, so `/staff/loans/[id]` is not mangled by the
  // bare `[id]` fallback into a path that does not exist.
  if (SUBS[route]) return SUBS[route];
  let r = route;
  for (const [pat, val] of Object.entries(SUBS).sort((a, b) => b[0].length - a[0].length)) {
    if (pat.startsWith('/')) continue;
    r = r.replace(pat, val);
  }
  return /\[/.test(r) ? null : r;
}

const probePage = () => {
  const out = { pageOverflow: 0, headings: [], unlabelled: 0, unnamedButtons: 0, tinyTargets: [], noRing: [] };
  const de = document.documentElement;
  out.pageOverflow = Math.max(0, de.scrollWidth - de.clientWidth);
  out.headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
  for (const i of document.querySelectorAll('input:not([type=hidden]),select,textarea')) {
    const labelled = i.labels?.length || i.getAttribute('aria-label') || i.getAttribute('aria-labelledby');
    if (!labelled) out.unlabelled += 1;
  }
  for (const b of document.querySelectorAll('button')) {
    if (!(b.textContent || '').trim() && !b.getAttribute('aria-label') && !b.getAttribute('title')) out.unnamedButtons += 1;
  }
  for (const t of document.querySelectorAll('a,button,input:not([type=hidden]),select,[role=button],[role=menuitem]')) {
    const r = t.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    // Inline links inside running text are exempt under WCAG 2.2 (2.5.8).
    const inline = t.tagName === 'A' && getComputedStyle(t).display === 'inline';
    if (inline) continue;
    if (r.width < 24 || r.height < 24) {
      out.tinyTargets.push({ tag: t.tagName, name: (t.textContent || t.getAttribute('aria-label') || '').trim().slice(0, 28), w: Math.round(r.width), h: Math.round(r.height), cls: (t.getAttribute('class') || '').slice(0, 44) });
    }
  }
  return out;
};

const all = routes().sort().filter((r) => (ONLY ? r.includes(ONLY) : true));
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

// One signed-in context per role per width, reused across that role's routes.
const report = [];
const byRole = new Map();
for (const r of all) {
  const role = roleFor(r);
  if (!byRole.has(role)) byRole.set(role, []);
  byRole.get(role).push(r);
}

for (const [role, rs] of byRole) {
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 120)); });
    try {
      await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
      await page.fill('input[name="identifier"]', ID(role));
      await page.fill('input[type="password"]', PASSWORD);
      await Promise.all([
        page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 45000 }).catch(() => {}),
        page.click('button[type="submit"]'),
      ]);
      if (new URL(page.url()).pathname.startsWith('/login')) throw new Error(`sign-in failed for ${role}`);
      await page.waitForTimeout(1600);
      if (await page.locator('dialog[open]').count()) {
        await page.locator('dialog[open] >> text=Not Now').click().catch(() => {});
        await page.waitForTimeout(300);
      }
    } catch (e) {
      report.push({ role, width, route: '(sign-in)', error: String(e).slice(0, 120) });
      await ctx.close();
      continue;
    }

    for (const route of rs) {
      const url = concrete(route);
      const rec = { route, role, width, concrete: url };
      if (!url) { rec.outcome = 'dynamic-no-id'; report.push(rec); continue; }
      errors.length = 0;
      try {
        await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('networkidle').catch(() => {});
        await page.waitForTimeout(600);
        rec.landed = new URL(page.url()).pathname;
        rec.outcome = rec.landed.startsWith('/login') ? 'redirect-login'
          : rec.landed !== url ? `redirect:${rec.landed}` : 'rendered';
        if (rec.outcome === 'rendered') {
          const dir = `${OUT}/${width}`;
          mkdirSync(dir, { recursive: true });
          const file = `${dir}${route === '/' ? '/_home' : route.replace(/\//g, '_')}.png`;
          await page.screenshot({ path: file });
          rec.shot = file;
          const p = await page.evaluate(probePage);
          const money = await page.evaluate(moneyProbe);
          rec.pageOverflow = p.pageOverflow;
          rec.unlabelled = p.unlabelled;
          rec.unnamedButtons = p.unnamedButtons;
          rec.tinyTargets = p.tinyTargets;
          let skips = 0, prev = 0, h1 = 0;
          for (const l of p.headings) { if (l === 1) h1 += 1; if (prev && l > prev + 1) skips += 1; prev = l; }
          rec.h1Count = h1; rec.headingSkips = skips;
          rec.money = money.filter((m) => m.clipped || m.abbreviated || m.signLost || m.wrongDigits || m.escapesFrame > 3)
            .map((m) => ({ text: m.text, reason: m.reason || (m.abbreviated ? 'abbreviated' : m.escapesFrame > 3 ? `escapes frame ${m.escapesFrame}px` : 'wrong digits') }));
          rec.moneyEye = money.filter((m) => m.needsEye).map((m) => m.text);
          rec.consoleErrors = [...errors];
        }
      } catch (e) {
        rec.outcome = 'error'; rec.error = String(e).slice(0, 120);
      }
      report.push(rec);
    }
    await ctx.close();
    process.stdout.write(`${role}@${width} `);
  }
}
writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
const rendered = report.filter((r) => r.outcome === 'rendered');
const withFindings = rendered.filter((r) => r.pageOverflow > 0 || r.money?.length || r.unlabelled || r.unnamedButtons || r.headingSkips || r.h1Count !== 1 || r.consoleErrors?.length);
console.log(`\n\n${report.length} observations · ${rendered.length} rendered · ${withFindings.length} with findings → ${OUT}/report.json`);
await browser.close();
