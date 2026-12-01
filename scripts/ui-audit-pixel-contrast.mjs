/**
 * Pixel-sampled contrast, for text that sits on a gradient or a photograph.
 *
 * `ui-audit-contrast.mjs` composites translucent colours over resolved
 * backdrops and reports "on image/gradient" where a ratio is not computable
 * from styles alone. That honesty leaves a gap, and the gap is where the worst
 * phase 2 defect lived: a gold icon on a gold bar at 1.16:1, invisible to every
 * style-based check because neither colour was wrong on its own.
 *
 * So this reads the rendered pixels. For a given element it screenshots the
 * element, sorts every pixel by relative luminance, and takes the 8th and 92nd
 * percentiles as the darkest and lightest the reader actually sees. Percentiles
 * rather than extremes, because anti-aliasing puts a handful of pixels at both
 * ends of any glyph edge and they are not what anybody reads.
 *
 * It is a floor, not a certificate: a pass means the darkest and lightest the
 * element contains are far enough apart, which for a line of text on a ground
 * is the question that matters.
 *
 * Read-only. Loopback only.
 */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const BASE = process.argv[2] ?? 'http://127.0.0.1:3000';
const OUT = process.argv[3] ?? 'docs/ui-modernization/phase3/pixel-contrast.json';
{
  const { hostname } = new URL(BASE);
  if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(hostname)) {
    throw new Error(`refusing to audit ${hostname}: loopback-only, by assertion.`);
  }
}
const PASSWORD = process.env.AUDIT_PASSWORD ?? 'AuditPass!2026';

/**
 * Decoding happens in the browser's own canvas rather than through an image
 * library, so this adds no dependency to the project — adding one would be a
 * change the governance puts behind approval, for a verification script.
 *
 * Pixels are classified against the element's own computed text colour rather
 * than by percentile. The percentile version is recorded here because it was
 * wrong in an instructive way: a nav item is mostly navy with a few per cent
 * of glyph, so its 92nd percentile is still background, and the probe reported
 * white-on-navy as 1.03:1 — a "failure" that was really the ground measured
 * against itself. Knowing which colour the text is supposed to be turns a
 * guess into a measurement.
 */
async function sample(page, locator) {
  const buf = await locator.screenshot();
  const b64 = buf.toString('base64');
  const color = await locator.evaluate((el) => getComputedStyle(el).color);
  return page.evaluate(async ([data, colorStr]) => {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = `data:image/png;base64,${data}`; });
    const cv = document.createElement('canvas');
    cv.width = img.width; cv.height = img.height;
    const cx = cv.getContext('2d');
    cx.drawImage(img, 0, 0);
    const { data: px } = cx.getImageData(0, 0, cv.width, cv.height);

    const m = colorStr.match(/[\d.]+/g) ?? [];
    let want = [Number(m[0]) || 0, Number(m[1]) || 0, Number(m[2]) || 0];
    const alpha = m.length > 3 ? Number(m[3]) : 1;

    // Translucent text never lands on its declared colour, so classifying
    // against that colour finds nothing: the rail's inactive labels are
    // rgba(255,255,255,0.65) and came back inconclusive. Composite the
    // declared colour over the ground first, and look for THAT. The ground is
    // taken as the modal pixel of the box, which for a nav item on a navy rail
    // is the navy.
    if (alpha < 0.999) {
      const bins = new Map();
      for (let i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 200) continue;
        const key = `${px[i] >> 3},${px[i + 1] >> 3},${px[i + 2] >> 3}`;
        bins.set(key, (bins.get(key) ?? 0) + 1);
      }
      let best = null, bestN = -1;
      for (const [k, n] of bins) if (n > bestN) { bestN = n; best = k; }
      const g = best.split(',').map((v) => (Number(v) << 3) + 4);
      want = want.map((c, i) => Math.round(c * alpha + g[i] * (1 - alpha)));
    }
    const f = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
    const L = (r, g, b) => 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);

    // Text pixels are the ones that landed on the declared colour. 40 per
    // channel is tight enough to exclude the ground and loose enough to keep
    // the body of a glyph; anti-aliased edges fall outside and are ignored,
    // which is correct — nobody reads the edge of a letter.
    const near = [], far = [];
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 200) continue;
      const d = Math.abs(px[i] - want[0]) + Math.abs(px[i + 1] - want[1]) + Math.abs(px[i + 2] - want[2]);
      (d <= 40 ? near : far).push(L(px[i], px[i + 1], px[i + 2]));
    }
    if (near.length < 12 || far.length < 12) return { inconclusive: true, textPixels: near.length, groundPixels: far.length };

    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    far.sort((a, b) => a - b);
    const fg = mean(near);
    // The ground is its median, not its mean: a photograph or gradient behind
    // the text has a spread, and the median is the tone most of it actually is.
    const bg = far[Math.floor(far.length / 2)];
    const r = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    return { ratio: Math.round(r * 100) / 100, textPixels: near.length, groundPixels: far.length, coverage: Math.round((near.length / (near.length + far.length)) * 1000) / 10 };
  }, [b64, color]);
}

const TARGETS = [
  { route: '/staff/admin', who: 'super_admin', sel: '[data-sidebar] a[aria-current="page"]', label: 'sidebar active item (text + gold marker on navy)', need: 4.5 },
  { route: '/staff/admin', who: 'super_admin', sel: '[data-sidebar] a:not([aria-current]) >> nth=1', label: 'sidebar inactive item on navy', need: 4.5 },
  { route: '/staff/admin', who: 'super_admin', sel: '[data-hero] h1', label: 'hero headline over photograph', need: 3 },
  { route: '/staff/admin', who: 'super_admin', sel: '[data-hero] p >> nth=0', label: 'hero kicker pill over photograph', need: 4.5 },
  { route: '/', who: 'member', sel: '[data-hero] h1', label: 'member hero headline over photograph', need: 3 },
  { route: '/login', who: null, sel: 'button[type="submit"]', label: 'Sign In button label on gradient', need: 4.5 },
];

const IDS = { super_admin: 'audit.super_admin@test.invalid', member: 'audit.member@test.invalid' };

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const results = [];
for (const width of [1440, 390]) {
  for (const t of TARGETS) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    try {
      await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
      if (t.who) {
        await page.fill('input[name="identifier"]', IDS[t.who]);
        await page.fill('input[type="password"]', PASSWORD);
        await Promise.all([
          page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 45000 }).catch(() => {}),
          page.click('button[type="submit"]'),
        ]);
        if (new URL(page.url()).pathname.startsWith('/login')) throw new Error('sign-in failed');
        await page.waitForTimeout(1500);
        if (await page.locator('dialog[open]').count()) {
          await page.locator('dialog[open] >> text=Not Now').click().catch(() => {});
          await page.waitForTimeout(300);
        }
        await page.goto(BASE + t.route, { waitUntil: 'domcontentloaded' });
      }
      await page.waitForTimeout(1300);
      const el = page.locator(t.sel).first();
      if (!(await el.count()) || !(await el.isVisible())) {
        results.push({ width, label: t.label, route: t.route, notRendered: true });
        console.log(`----  @${width} ${t.label.padEnd(48)} not rendered at this width`);
        continue;
      }
      const s = await sample(page, el);
      const pass = s && typeof s.ratio === 'number' ? s.ratio >= t.need : null;
      results.push({ width, label: t.label, route: t.route, need: t.need, ...(s ?? {}), pass });
      console.log(`${pass === null ? 'inconc' : pass ? 'pass' : 'FAIL'}  @${width} ${t.label.padEnd(48)} ${s && s.ratio ? s.ratio + ':1' : '—'} needs ${t.need}${s && s.coverage ? `  (text ${s.coverage}% of box)` : ''}`);
    } catch (e) {
      results.push({ width, label: t.label, error: String(e).slice(0, 110) });
      console.log(`err   @${width} ${t.label} — ${String(e).slice(0, 70)}`);
    } finally { await ctx.close(); }
  }
}
writeFileSync(OUT, JSON.stringify(results, null, 2));
const fails = results.filter((r) => r.pass === false);
console.log(`\n${fails.length} pixel-sampled contrast failures → ${OUT}`);
await browser.close();
