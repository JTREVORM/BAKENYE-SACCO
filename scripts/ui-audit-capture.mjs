/**
 * UI/UX modernization audit harness — PHASE 1 BASELINE.
 *
 * Drives the real application in Chromium against the throwaway local stack and
 * records, per route and per viewport:
 *
 *   - whether the route rendered, redirected, or errored, for each role
 *   - horizontal page overflow
 *   - elements overflowing the viewport that no ancestor clips
 *   - clipped / truncated text
 *   - tap targets under 44px (and the WCAG 2.5.8 24px floor)
 *   - overlapping interactive controls
 *   - broken images and images without alt text
 *   - inputs without labels, buttons without an accessible name
 *   - heading-order breaks and missing h1
 *   - duplicate element ids
 *   - CSS animations / transitions in flight
 *
 * Screenshots land in docs/ui-modernization/screenshots/before/<width>/.
 * A machine-readable result lands in docs/ui-modernization/screenshots/before/report.json.
 *
 *   node scripts/ui-audit-capture.mjs matrix      # role x route access matrix
 *   node scripts/ui-audit-capture.mjs shots       # screenshots + defect checks
 *
 * LOCAL TEST STACK ONLY. Refuses any non-loopback base URL, so it can never be
 * pointed at the SACCO's live system or at real member data.
 */
import { chromium } from 'playwright';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.AUDIT_BASE ?? 'http://127.0.0.1:3000';
if (!['127.0.0.1', 'localhost'].includes(new URL(BASE).hostname)) {
  throw new Error(`Refusing to audit a non-loopback target: ${BASE}`);
}
const OUT = process.env.AUDIT_OUT ?? 'docs/ui-modernization/screenshots/before';
// The container's Chromium build does not match the pinned Playwright's expected
// revision, so point at the preinstalled binary rather than downloading another.
const CHROME = process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium';
const PASSWORD = 'AuditPass!2026';

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 834, height: 1112 },
  mobile: { width: 390, height: 844 },
};

const ROLES = [
  { key: 'super_admin', id: 'audit.super_admin@test.invalid' },
  { key: 'admin', id: 'audit.admin@test.invalid' },
  { key: 'manager', id: 'audit.manager@test.invalid' },
  { key: 'cashier', id: 'audit.cashier@test.invalid' },
  { key: 'loan_officer', id: 'audit.loan_officer@test.invalid' },
  { key: 'accountant', id: 'audit.accountant@test.invalid' },
  { key: 'field_officer', id: 'audit.field_officer@test.invalid' },
  { key: 'viewer', id: 'audit.viewer@test.invalid' },
  { key: 'member', id: 'audit.member@test.invalid' },
];

const IDS = {
  member: '4e5f69a2-178f-412c-a8e5-1ce0e7e35c63',
  loan: '4b38602e-2d15-4e60-a3b7-19988b20656b',
  loanActive: 'b439af00-4cb1-48bf-805a-596794b77431',
  product: '61889aa5-0da0-410b-95a3-8d75714fdeff',
  txn: 'ebbf9733-c94a-4fdb-8fa0-3eb63f0d703b',
  memberTxn: '11426565-8b78-4580-929e-ec2fb8ca34d9',
};

/** Every route, with dynamic segments resolved. `area` groups the register. */
export const ROUTES = [
  // --- signed out -----------------------------------------------------------
  { path: '/login', area: 'auth', anon: true },
  { path: '/forgot-password', area: 'auth', anon: true },
  { path: '/reset-password', area: 'auth', anon: true },
  { path: '/change-password', area: 'auth' },
  { path: '/help', area: 'auth', anon: true },
  { path: '/no-member-record', area: 'auth' },
  // --- member portal --------------------------------------------------------
  { path: '/', area: 'member' },
  { path: '/savings', area: 'member' },
  { path: '/savings/deposit', area: 'member' },
  { path: '/shares', area: 'member' },
  { path: '/shares/buy', area: 'member' },
  { path: '/loans', area: 'member' },
  { path: '/loans/apply', area: 'member' },
  { path: '/loans/repay', area: 'member' },
  { path: `/loans/${IDS.loan}`, area: 'member', template: '/loans/[id]' },
  { path: '/transactions', area: 'member' },
  { path: `/transactions/${IDS.memberTxn}`, area: 'member', template: '/transactions/[id]' },
  { path: '/statements', area: 'member' },
  { path: '/reports', area: 'member' },
  { path: '/guarantees', area: 'member' },
  { path: '/notifications', area: 'member' },
  { path: '/profile', area: 'member' },
  { path: '/more', area: 'member' },
  // --- staff dashboards -----------------------------------------------------
  { path: '/staff', area: 'staff' },
  { path: '/staff/admin', area: 'staff' },
  { path: '/staff/desk', area: 'staff' },
  { path: '/staff/loans-desk', area: 'staff' },
  { path: '/staff/profile', area: 'staff' },
  { path: '/staff/notifications', area: 'staff' },
  // --- staff members --------------------------------------------------------
  { path: '/staff/members', area: 'staff-members' },
  { path: '/staff/members/new', area: 'staff-members' },
  { path: `/staff/members/${IDS.member}`, area: 'staff-members', template: '/staff/members/[id]' },
  { path: `/staff/members/${IDS.member}/edit`, area: 'staff-members', template: '/staff/members/[id]/edit' },
  { path: `/staff/members/${IDS.member}/ledger`, area: 'staff-members', template: '/staff/members/[id]/ledger' },
  { path: '/staff/membership-fees', area: 'staff-members' },
  // --- staff savings & shares ----------------------------------------------
  { path: '/staff/savings', area: 'staff-savings' },
  { path: '/staff/savings/collect', area: 'staff-savings' },
  { path: '/staff/savings/record', area: 'staff-savings' },
  { path: '/staff/savings/records', area: 'staff-savings' },
  { path: '/staff/savings/performance', area: 'staff-savings' },
  { path: '/staff/shares', area: 'staff-savings' },
  { path: '/staff/shares/sell', area: 'staff-savings' },
  // --- staff loans ----------------------------------------------------------
  { path: '/staff/loans', area: 'staff-loans' },
  { path: '/staff/loans/new', area: 'staff-loans' },
  { path: `/staff/loans/${IDS.loan}`, area: 'staff-loans', template: '/staff/loans/[id]' },
  { path: `/staff/loans/${IDS.loanActive}/repay`, area: 'staff-loans', template: '/staff/loans/[id]/repay' },
  { path: '/staff/loans/products', area: 'staff-loans' },
  { path: '/staff/loans/products/new', area: 'staff-loans' },
  { path: `/staff/loans/products/${IDS.product}`, area: 'staff-loans', template: '/staff/loans/products/[id]' },
  // --- staff transactions ---------------------------------------------------
  { path: '/staff/transactions', area: 'staff-txn' },
  { path: `/staff/transactions/${IDS.txn}`, area: 'staff-txn', template: '/staff/transactions/[id]' },
  { path: '/staff/transactions/cash', area: 'staff-txn' },
  // --- staff finance --------------------------------------------------------
  { path: '/staff/finance', area: 'staff-finance' },
  { path: '/staff/finance/merchant', area: 'staff-finance', template: '/staff/finance/[type]' },
  { path: '/staff/finance/bank', area: 'staff-finance', template: '/staff/finance/[type]' },
  { path: '/staff/finance/cash', area: 'staff-finance', template: '/staff/finance/[type]' },
  { path: '/staff/finance/accounts', area: 'staff-finance' },
  { path: '/staff/finance/receipts', area: 'staff-finance' },
  { path: '/staff/finance/payments', area: 'staff-finance' },
  { path: '/staff/finance/expenses', area: 'staff-finance' },
  { path: '/staff/finance/income-expenses', area: 'staff-finance' },
  { path: '/staff/finance/transfers', area: 'staff-finance' },
  { path: '/staff/finance/reconciliation', area: 'staff-finance' },
  { path: '/staff/finance/reconciliation/new', area: 'staff-finance' },
  { path: '/staff/finance/ledger', area: 'staff-finance' },
  { path: '/staff/finance/reports', area: 'staff-finance' },
  { path: '/staff/finance/new/collection', area: 'staff-finance' },
  { path: '/staff/finance/new/receipt', area: 'staff-finance' },
  { path: '/staff/finance/new/payment', area: 'staff-finance' },
  { path: '/staff/finance/new/expense', area: 'staff-finance' },
  { path: '/staff/finance/new/transfer', area: 'staff-finance' },
  // --- staff reports & administration --------------------------------------
  { path: '/staff/reports', area: 'staff-admin' },
  { path: '/staff/reports/members', area: 'staff-admin' },
  { path: '/staff/reports/statement', area: 'staff-admin' },
  { path: '/staff/users', area: 'staff-admin' },
  { path: '/staff/roles', area: 'staff-admin' },
  { path: '/staff/audit', area: 'staff-admin' },
  { path: '/staff/settings', area: 'staff-admin' },
  { path: '/admin', area: 'staff-admin', template: '/admin/[[...path]]' },
  // --- dev fixture harness --------------------------------------------------
  { path: '/dev/preview', area: 'dev', anon: true },
  { path: '/dev/preview/member', area: 'dev', anon: true },
  { path: '/dev/preview/dashboard', area: 'dev', anon: true },
  { path: '/dev/preview/receipt', area: 'dev', anon: true },
  { path: '/dev/preview/certification', area: 'dev', anon: true },
  { path: '/dev/preview/staff/overview', area: 'dev', anon: true, template: '/dev/preview/staff/[dashboard]' },
];

// Google Fonts must come through Node: the container browser does not trust the
// outbound proxy certificate, Node does. Same approach the documentation
// capture already uses, so type renders as it does in production.
const fontCache = new Map();
async function serveFont(route, request) {
  const url = request.url();
  if (!fontCache.has(url)) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': request.headers()['user-agent'] ?? '' } });
      fontCache.set(url, {
        status: res.status,
        contentType: res.headers.get('content-type') ?? 'text/css',
        body: Buffer.from(await res.arrayBuffer()),
      });
    } catch {
      fontCache.set(url, { status: 504, contentType: 'text/plain', body: Buffer.from('') });
    }
  }
  const hit = fontCache.get(url);
  await route.fulfill({ status: hit.status, contentType: hit.contentType, body: hit.body });
}

async function context(browser, viewport, touch) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    hasTouch: touch,
    isMobile: touch,
    userAgent: touch
      ? 'Mozilla/5.0 (Linux; Android 12; SM-A125F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36'
      : undefined,
  });
  await ctx.route('https://fonts.googleapis.com/**', serveFont);
  await ctx.route('https://fonts.gstatic.com/**', serveFont);
  return ctx;
}

async function signIn(page, identifier) {
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="identifier"]', identifier);
  await page.fill('input[type="password"]', PASSWORD);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 45_000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForLoadState('networkidle').catch(() => {});
  const landed = page.url();
  // A failed sign-in is silent otherwise: every route then records
  // `redirect:login` and every screenshot is skipped, and the run looks like a
  // product with no accessible pages rather than a backend that is down. That
  // happened once; it will not happen quietly again.
  if (new URL(landed).pathname.startsWith('/login')) {
    throw new Error(
      `sign-in failed for ${identifier} — still on /login. Is the gateway up? ` +
      `Check: curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:54321/`,
    );
  }
  return landed;
}

/** Everything measured inside the page, in one pass. */
const PROBE = `(() => {
  const vw = window.innerWidth, vh = window.innerHeight;
  const out = {
    pageOverflow: null, overflowing: [], clipped: [], smallTargets: [], tinyTargets: [],
    overlaps: [], brokenImages: [], noAlt: [], unlabelledInputs: [], unnamedButtons: [],
    headingOrder: [], duplicateIds: [], animating: [], h1Count: 0, title: document.title,
    interactiveCount: 0, gradientCount: 0, shadowCount: 0, fontFamilies: [], fontSizes: [],
    colors: [], landmarks: {}, focusableNoOutline: 0,
  };
  const sw = document.documentElement.scrollWidth;
  if (sw > vw + 1) out.pageOverflow = { scrollWidth: sw, viewport: vw, by: sw - vw };

  const desc = (el) => {
    const id = el.id ? '#' + el.id : '';
    const cls = (el.getAttribute('class') || '').trim().split(/\\s+/).slice(0, 3).join('.');
    const txt = (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40);
    return el.tagName.toLowerCase() + id + (cls ? '.' + cls : '') + (txt ? ' "' + txt + '"' : '');
  };
  const clipsOverflow = (el) => {
    let p = el.parentElement;
    while (p) {
      const s = getComputedStyle(p);
      if (/hidden|clip|auto|scroll/.test(s.overflowX)) return true;
      p = p.parentElement;
    }
    return false;
  };

  const all = Array.from(document.querySelectorAll('*'));
  const ids = new Map();
  for (const el of all) {
    if (el.id) ids.set(el.id, (ids.get(el.id) || 0) + 1);
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;

    // viewport overflow that nothing clips
    if ((r.right > vw + 1 || r.left < -1) && !clipsOverflow(el) && r.width <= vw * 2) {
      out.overflowing.push({ el: desc(el), left: Math.round(r.left), right: Math.round(r.right), vw });
    }
    // style census
    if (/gradient/.test(s.backgroundImage)) out.gradientCount++;
    if (s.boxShadow && s.boxShadow !== 'none') out.shadowCount++;
    if (s.fontFamily) out.fontFamilies.push(s.fontFamily.split(',')[0].replace(/["']/g, ''));
    if ((el.textContent || '').trim() && !el.children.length) out.fontSizes.push(s.fontSize);
    if (s.animationName !== 'none' && s.animationPlayState === 'running') {
      out.animating.push({ el: desc(el), name: s.animationName, dur: s.animationDuration });
    }
  }
  for (const [id, n] of ids) if (n > 1) out.duplicateIds.push({ id, count: n });

  // clipped text: a leaf whose content overflows its box with no scroll and no ellipsis
  for (const el of all) {
    if (el.children.length) continue;
    const t = (el.textContent || '').trim();
    if (!t) continue;
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const overH = el.scrollHeight > el.clientHeight + 1;
    const overW = el.scrollWidth > el.clientWidth + 1;
    if (!overH && !overW) continue;
    if (/auto|scroll/.test(s.overflowY) || /auto|scroll/.test(s.overflowX)) continue;
    if (s.textOverflow === 'ellipsis') continue;
    if (s.webkitLineClamp && s.webkitLineClamp !== 'none') continue;
    out.clipped.push({ el: desc(el), scrollH: el.scrollHeight, clientH: el.clientHeight, scrollW: el.scrollWidth, clientW: el.clientWidth });
  }

  // interactive controls
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=tab],[role=checkbox],[role=switch],[tabindex]:not([tabindex="-1"])';
  const controls = Array.from(document.querySelectorAll(SEL)).filter((el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  out.interactiveCount = controls.length;
  const boxes = [];
  for (const el of controls) {
    const r = el.getBoundingClientRect();
    boxes.push({ el, r });
    if (r.height < 44 || r.width < 44) {
      out.smallTargets.push({ el: desc(el), w: Math.round(r.width), h: Math.round(r.height) });
    }
    if (r.height < 24 || r.width < 24) {
      out.tinyTargets.push({ el: desc(el), w: Math.round(r.width), h: Math.round(r.height) });
    }
    // accessible name
    const tag = el.tagName.toLowerCase();
    const name = (el.getAttribute('aria-label') || el.getAttribute('title') || (el.textContent || '').trim()
      || (el.getAttribute('aria-labelledby') ? 'ref' : '')).trim();
    if ((tag === 'button' || el.getAttribute('role') === 'button') && !name) {
      out.unnamedButtons.push({ el: desc(el) });
    }
    if (tag === 'input' || tag === 'select' || tag === 'textarea') {
      const type = (el.getAttribute('type') || '').toLowerCase();
      if (type === 'submit' || type === 'button' || type === 'image') continue;
      const labelled = !!(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')
        || (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]'))
        || el.closest('label'));
      if (!labelled) out.unlabelledInputs.push({ el: desc(el), type });
    }
  }
  // overlapping interactive controls (both visible, neither containing the other)
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (ox > 2 && oy > 2) {
        const area = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
        if ((ox * oy) / area > 0.25) {
          out.overlaps.push({ a: desc(a.el), b: desc(b.el), overlap: Math.round(ox * oy) });
        }
      }
    }
  }

  for (const img of document.querySelectorAll('img')) {
    if (img.complete && img.naturalWidth === 0) out.brokenImages.push({ src: img.currentSrc || img.src });
    if (!img.hasAttribute('alt')) out.noAlt.push({ src: (img.currentSrc || img.src).slice(-60) });
  }

  const hs = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).filter((h) => {
    const s = getComputedStyle(h); return s.display !== 'none' && s.visibility !== 'hidden';
  });
  out.h1Count = hs.filter((h) => h.tagName === 'H1').length;
  let prev = 0;
  for (const h of hs) {
    const lvl = Number(h.tagName[1]);
    if (prev && lvl > prev + 1) out.headingOrder.push({ from: 'h' + prev, to: 'h' + lvl, text: (h.textContent || '').trim().slice(0, 40) });
    prev = lvl;
  }
  out.landmarks = {
    main: document.querySelectorAll('main,[role=main]').length,
    nav: document.querySelectorAll('nav,[role=navigation]').length,
    header: document.querySelectorAll('header,[role=banner]').length,
    footer: document.querySelectorAll('footer,[role=contentinfo]').length,
    h1: out.h1Count,
  };
  out.fontFamilies = [...new Set(out.fontFamilies)];
  out.fontSizes = [...new Set(out.fontSizes)];
  return out;
})()`;

const slug = (p) => (p === '/' ? 'root' : p.replace(/^\//, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/-+$/, ''));

async function visit(page, route) {
  const url = `${BASE}${route.path}`;
  const consoleErrors = [];
  const onMsg = (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200)); };
  page.on('console', onMsg);
  let status = null, error = null;
  try {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    status = res ? res.status() : null;
    await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(500);
  } catch (e) {
    error = String(e.message || e).slice(0, 200);
  }
  page.off('console', onMsg);
  const landed = page.url().replace(BASE, '') || '/';
  return { status, error, landed, consoleErrors };
}

function outcome(route, landed, error) {
  // A navigation that threw leaves page.url() pointing at wherever the page was
  // last, so deriving a redirect from it manufactures a result that never
  // happened. An earlier run recorded 45 bogus "redirect:/staff/members/..."
  // rows that way after the renderer died. An error is an error.
  if (error) return /browser has been closed|Target page/.test(error) ? 'error:browser-closed' : 'error';
  const want = route.path;
  if (landed === want || landed.split('?')[0] === want) return 'rendered';
  const l = landed.split('?')[0];
  if (l === '/login') return 'redirect:login';
  if (l === '/change-password') return 'redirect:change-password';
  if (l === '/no-member-record') return 'redirect:no-member-record';
  return `redirect:${l}`;
}

async function runMatrix() {
  // One browser per role. A single long-lived browser was observed to die part
  // way through the sweep under memory pressure, taking every result with it;
  // results are now appended to disk after each role so a crash costs one role,
  // not the run.
  await mkdir(OUT, { recursive: true });
  const file = path.join(OUT, 'access-matrix.json');
  let rows = [];
  try { rows = JSON.parse(await readFile(file, 'utf8')); } catch { rows = []; }
  const done = new Set(rows.map((r) => r.role));

  const subjects = [...ROLES.map((r) => ({ ...r, anon: false })), { key: 'anonymous', id: null }];
  for (const subject of subjects) {
    if (done.has(subject.key)) { process.stderr.write(`[${subject.key}] already recorded, skipping\n`); continue; }
    const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    let completed = false;
    const before = rows.length;
    try {
      const ctx = await context(browser, VIEWPORTS.desktop, false);
      const page = await ctx.newPage();
      page.setDefaultTimeout(45_000);
      let landing = '(anonymous)';
      if (subject.id) landing = (await signIn(page, subject.id)).replace(BASE, '');
      process.stderr.write(`\n[${subject.key}] landed ${landing}\n`);
      for (const route of ROUTES) {
        if (route.area === 'dev' && subject.id) continue;
        const r = await visit(page, route);
        const o = outcome(route, r.landed, r.error);
        rows.push({
          role: subject.key, path: route.path, template: route.template ?? route.path,
          area: route.area, landingPath: landing, outcome: o,
          status: r.status, error: r.error, consoleErrors: r.consoleErrors.length,
        });
        process.stderr.write(o === 'rendered' ? '\u2714' : o.startsWith('error') ? '\u2718' : '\u00b7');
        // Once the browser is gone every later row is noise. Abandon the role so
        // the rerun redoes it whole rather than topping up corrupt data.
        if (o === 'error:browser-closed') throw new Error(`renderer lost during ${subject.key}`);
      }
      await ctx.close();
      completed = true;
    } catch (e) {
      process.stderr.write(`\n[${subject.key}] ABORTED: ${String(e.message).slice(0, 120)}\n`);
    } finally {
      await browser.close().catch(() => {});
    }
    if (!completed) {
      rows.length = before; // drop the partial, corrupt role entirely
      process.stderr.write(`  [${subject.key} discarded - rerun will redo it]\n`);
    }
    await writeFile(file, JSON.stringify(rows, null, 2));
    process.stderr.write(`  (${rows.length} rows saved)\n`);
  }
  process.stderr.write(`\nmatrix rows: ${rows.length}\n`);
}

async function runShots(browser) {
  const findings = [];
  // Routes captured as super_admin (staff + admin), as member (portal), anon (auth + dev)
  const plan = [
    { role: ROLES.find((r) => r.key === 'super_admin'), areas: ['staff', 'staff-members', 'staff-savings', 'staff-loans', 'staff-txn', 'staff-finance', 'staff-admin'] },
    { role: ROLES.find((r) => r.key === 'member'), areas: ['member'] },
    { role: null, areas: ['auth', 'dev'] },
  ];
  for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
    const touch = vpName === 'mobile';
    for (const group of plan) {
      const ctx = await context(browser, vp, touch);
      const page = await ctx.newPage();
      page.setDefaultTimeout(45_000);
      if (group.role) await signIn(page, group.role.id);
      const dir = path.join(OUT, vpName);
      await mkdir(dir, { recursive: true });
      for (const route of ROUTES.filter((r) => group.areas.includes(r.area))) {
        const r = await visit(page, route);
        const o = outcome(route, r.landed);
        let probe = null, shotPath = null;
        if (o === 'rendered') {
          try { probe = await page.evaluate(PROBE); } catch (e) { probe = { probeError: String(e.message).slice(0, 150) }; }
          shotPath = path.join(dir, `${slug(route.path)}.png`);
          await page.screenshot({ path: shotPath, fullPage: true }).catch(() => { shotPath = null; });
        }
        findings.push({
          viewport: vpName, width: vp.width, role: group.role ? group.role.key : 'anonymous',
          path: route.path, template: route.template ?? route.path, area: route.area,
          outcome: o, status: r.status, error: r.error,
          consoleErrors: r.consoleErrors, screenshot: shotPath, probe,
        });
        process.stderr.write(`${o === 'rendered' ? '✔' : '·'}`);
      }
      await ctx.close();
      // Saved after every group so a renderer crash costs one group, not the run.
      await writeFile(path.join(OUT, 'report.json'), JSON.stringify(findings, null, 2));
    }
    process.stderr.write(`  [${vpName} done, ${findings.length} captures]\n`);
  }
  await writeFile(path.join(OUT, 'report.json'), JSON.stringify(findings, null, 2));
  process.stderr.write(`\ncaptures: ${findings.length}\n`);
}

const mode = process.argv[2] ?? 'shots';
if (mode === 'matrix') {
  await runMatrix();
} else {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try { await runShots(browser); } finally { await browser.close(); }
}
