/**
 * Negative and positive controls for the verification instruments.
 *
 * The Phase 3 independent review found three real monetary losses that the
 * money probe reported as clean, and an invisible focus ring that the keyboard
 * probe counted as present. In both cases the instrument passed the correct
 * implementation and could not detect the defective one — which makes it not a
 * release gate but a decoration.
 *
 * So before either probe is trusted again, it is run against fixtures that are
 * deliberately broken in each way that has actually bitten this project, and
 * against controls that must NOT trip. A probe is only evidence if it can go
 * red.
 *
 * The fixtures live in `scripts/fixtures/` and are never imported by the
 * application. The money probe under test is the SAME module the real audit
 * runs (`scripts/lib/money-probe.mjs`), not a copy of its logic.
 *
 * Exit code 0 = every control behaved as required. 1 = the instruments are not
 * trustworthy and no result from them should be reported.
 */
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { moneyProbe } from './lib/money-probe.mjs';
import { hasRing } from './lib/focus-probe.mjs';

const FIXTURE = pathToFileURL(resolve('scripts/fixtures/money-negative-controls.html')).href;
const FOCUS_FIXTURE = pathToFileURL(resolve('scripts/fixtures/focus-negative-controls.html')).href;

let failures = 0;
const check = (name, pass, detail = '') => {
  console.log(`  ${pass ? 'pass' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
  if (!pass) failures += 1;
};

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

/* ---------------------------------------------------------- money probe --- */
{
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(FIXTURE, { waitUntil: 'load' });
  await page.waitForTimeout(250);

  // The real probe groups its rows, which would hide individual cases, so the
  // fixture is read case by case through the same detection function.
  const rows = await page.evaluate(moneyProbe);
  // Keyed by case id, not by text: two controls may legitimately show the same
  // figure, and keying by text silently dropped one of each such pair.
  const byCase = new Map();
  for (const r of rows) if (r.caseId) byCase.set(r.caseId, r);

  const cases = await page.evaluate(() =>
    [...document.querySelectorAll('[data-case]')].map((el) => ({
      id: el.getAttribute('data-case'),
      text: (el.textContent || '').trim(),
      expect: el.getAttribute('data-expect-detect') || null,
    })),
  );

  console.log('\nMoney probe — negative controls (each MUST be detected):');
  for (const c of cases.filter((x) => x.expect)) {
    const row = byCase.get(c.id);
    // `needsEye` counts as detection. The probe seeing a defect and the gate
    // blocking on it are two different questions: occlusion cannot be made
    // deterministic on this product, so it is reported for a person to confirm
    // rather than failing a build. The control still has to prove the probe
    // can see it.
    const detected = !!row && (row.clipped || row.wrongDigits || row.escapesParent || row.escapesFrame || row.signLost || row.needsEye || row.abbreviated);
    const how = detected
      ? (row.reason || row.eyeReason || (row.wrongDigits ? 'digits disagree with the stated value' : 'overflows its box'))
      : 'NOT DETECTED';
    check(`${c.id}  "${c.text}"`, detected, how);
  }

  console.log('\nMoney probe — positive controls (each MUST NOT be detected):');
  for (const c of cases.filter((x) => !x.expect)) {
    const row = byCase.get(c.id);
    const flagged = !!row && (row.clipped || row.wrongDigits || row.signLost || row.needsEye || row.abbreviated);
    check(`${c.id}  "${c.text}"`, !flagged, flagged ? `false positive: ${row.reason || 'wrongDigits'}` : 'correctly clean');
  }
  await ctx.close();
}

/* ---------------------------------------------------------- focus probe --- */
{
  const ctx = await browser.newContext({ viewport: { width: 900, height: 700 } });
  const page = await ctx.newPage();
  await page.goto(FOCUS_FIXTURE, { waitUntil: 'load' });
  await page.waitForTimeout(250);

  const cases = await page.evaluate(() =>
    [...document.querySelectorAll('[data-case]')].map((el) => ({
      id: el.getAttribute('data-case'),
      expect: el.getAttribute('data-expect-detect') || null,
    })),
  );

  console.log('\nFocus probe — controls:');
  for (const c of cases) {
    const style = await page.evaluate((id) => {
      const el = document.querySelector(`[data-case="${id}"]`);
      el.focus();
      const s = getComputedStyle(el);
      return { outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, outlineColor: s.outlineColor, boxShadow: s.boxShadow };
    }, c.id);
    const ring = hasRing(style);
    const mustDetect = !!c.expect; // "detect" = report as having NO visible ring
    check(
      `${c.id}  ${mustDetect ? 'invisible ring must be caught' : 'real ring must be accepted'}`,
      mustDetect ? !ring : ring,
      `outline ${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}; shadow ${String(style.boxShadow).slice(0, 44)}`,
    );
  }
  await ctx.close();
}

await browser.close();
console.log(`\n${failures === 0 ? 'ALL CONTROLS BEHAVED AS REQUIRED' : failures + ' CONTROL(S) FAILED — the instruments are not trustworthy'}`);
process.exit(failures === 0 ? 0 : 1);
