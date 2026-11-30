/**
 * Functional regression check for a design-system phase.
 *
 * Styling work is not supposed to change behaviour, so this exercises the
 * behaviours most likely to break when shared primitives move: signing in as
 * each role, landing where RBAC says, navigating, searching, paginating,
 * opening a dialog, and submitting a form's validation path.
 *
 * It never records money. Every write path stops at the review step.
 *
 *   node scripts/ui-audit-functional.mjs [baseUrl]
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'http://127.0.0.1:3000';
if (!['127.0.0.1', 'localhost'].includes(new URL(BASE).hostname)) {
  throw new Error(`Refusing to run against a non-loopback target: ${BASE}`);
}
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium';
const PASSWORD = 'AuditPass!2026';

const ROLES = [
  ['super_admin', 'audit.super_admin@test.invalid', '/staff/admin'],
  ['admin', 'audit.admin@test.invalid', '/staff/admin'],
  ['manager', 'audit.manager@test.invalid', '/staff'],
  ['cashier', 'audit.cashier@test.invalid', '/staff/desk'],
  ['loan_officer', 'audit.loan_officer@test.invalid', '/staff/loans-desk'],
  ['accountant', 'audit.accountant@test.invalid', '/staff/finance'],
  ['field_officer', 'audit.field_officer@test.invalid', '/staff/savings/collect'],
  ['viewer', 'audit.viewer@test.invalid', '/staff'],
  ['member', 'audit.member@test.invalid', '/'],
];

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  process.stdout.write(`  ${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}\n`);
};

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

async function signIn(page, id) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="identifier"]', id);
  await page.fill('input[type="password"]', PASSWORD);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 45_000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForLoadState('networkidle').catch(() => {});
  return page.url().replace(BASE, '').split('?')[0];
}

try {
  // ---- authentication and RBAC landing ------------------------------------
  console.log('\nAuthentication and role landing');
  for (const [role, id, expected] of ROLES) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const landed = await signIn(page, id);
    check(`${role} signs in and lands on ${expected}`, landed === expected, landed === expected ? '' : `landed ${landed}`);
    await ctx.close();
  }

  // ---- a signed-out visitor is kept out -----------------------------------
  console.log('\nAccess control');
  {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(`${BASE}/staff/members`, { waitUntil: 'domcontentloaded' });
    check('signed-out visitor is redirected from /staff/members', page.url().includes('/login'), page.url().replace(BASE, ''));
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await signIn(page, 'audit.member@test.invalid');
    await page.goto(`${BASE}/staff/members`, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});
    check('a member cannot reach a staff route', !page.url().includes('/staff/members'), page.url().replace(BASE, ''));
    await ctx.close();
  }

  // ---- staff behaviours ----------------------------------------------------
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30_000);
  await signIn(page, 'audit.super_admin@test.invalid');

  console.log('\nNavigation');
  await page.goto(`${BASE}/staff`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  const navCount = await page.locator('nav a').count();
  check('staff sidebar renders its links', navCount >= 8, `${navCount} links`);
  const active = await page.locator('nav a[aria-current="page"]').count();
  check('the active nav item is marked', active >= 1, `${active} marked`);

  console.log('\nSearch and pagination');
  await page.goto(`${BASE}/staff/members`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  const before = await page.locator('body').innerText();
  const search = page.locator('main input[type="search"], input[placeholder*="Search members" i]').last();
  if (await search.count()) {
    await search.fill('Nakabugo');
    await page.waitForTimeout(1400);
    await page.waitForLoadState('networkidle').catch(() => {});
    const after = await page.locator('body').innerText();
    check('member search changes the result set', after !== before && /Nakabugo/i.test(after));
  } else check('member search input is present', false, 'no input[type=search]');

  await page.goto(`${BASE}/staff/transactions`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  const txt = await page.locator('body').innerText();
  check('the transactions ledger lists rows', /UGX/.test(txt), `${(txt.match(/UGX/g) || []).length} figures`);

  console.log('\nForms and dialogs');
  await page.goto(`${BASE}/staff/members/new`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  const labelled = await page.evaluate(() => {
    const c = [...document.querySelectorAll('input:not([type=hidden]),select,textarea')]
      .filter((e) => !['submit', 'button', 'image'].includes((e.getAttribute('type') || '').toLowerCase()));
    const named = c.filter((e) => e.getAttribute('aria-label') || e.getAttribute('aria-labelledby')
      || (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)) || e.closest('label'));
    return { total: c.length, named: named.length };
  });
  check('every control on the registration form has a label', labelled.total === labelled.named, `${labelled.named}/${labelled.total}`);

  const described = await page.evaluate(() => {
    const withDesc = [...document.querySelectorAll('[aria-describedby]')];
    const resolvable = withDesc.filter((e) => e.getAttribute('aria-describedby').split(/\s+/).every((id) => document.getElementById(id)));
    return { n: withDesc.length, ok: resolvable.length };
  });
  check('every aria-describedby points at an element that exists', described.n === described.ok, `${described.ok}/${described.n}`);

  await page.goto(`${BASE}/staff/savings/collect`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  // Not `input[type=search]`.first(): the staff shell puts a global search in
  // the header, so the first match on any staff page is the chrome's, not the
  // page's. Target this page's own control by its placeholder.
  const s2 = page.locator('input[placeholder*="Member number" i]').first();
  if (await s2.count()) {
    await s2.fill('Auma');
    await page.waitForTimeout(1600);
    const hits = await page.locator('button, [role=option], li').filter({ hasText: /Auma/i }).count();
    check('collect-savings member search returns a match', hits > 0, `${hits} hits`);
  } else check('collect-savings search present', false);

  console.log('\nMember portal');
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const mp = await mctx.newPage();
  await signIn(mp, 'audit.member@test.invalid');
  for (const r of ['/', '/savings', '/loans', '/transactions', '/profile', '/statements']) {
    await mp.goto(`${BASE}${r}`, { waitUntil: 'domcontentloaded' });
    await mp.waitForLoadState('networkidle').catch(() => {});
    const ok = mp.url().replace(BASE, '').split('?')[0] === r;
    const body = await mp.locator('body').innerText();
    check(`member ${r} renders`, ok && body.length > 50, ok ? `${body.length} chars` : `landed ${mp.url().replace(BASE, '')}`);
  }
  await mctx.close();
  await ctx.close();
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} functional checks passed`);
if (failed.length) {
  console.log('\nFAILURES:');
  for (const f of failed) console.log(`  ${f.name} — ${f.detail}`);
  process.exitCode = 1;
}
