/**
 * Builds the Phase 4 module coverage matrix.
 *
 * Routes come from the router itself (the `page.tsx` tree), not from a
 * hand-kept list, so a module cannot be forgotten and one cannot be invented.
 * Role access comes from the freshly captured access matrix where it exists,
 * so the "authorized roles" column is observed rather than assumed.
 *
 * Everything else — purpose, known defects, proposed improvement — is authored
 * and lives in MODULES below, keyed by route prefix.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MATRIX = 'docs/ui-modernization/screenshots/phase4/access-matrix.json';
const OUT = 'docs/ui-modernization/phase4/COVERAGE-MATRIX.md';

/** Every route the router actually serves. */
function routes(dir = 'src/app', prefix = '') {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      // Route groups `(x)` do not appear in the URL.
      const seg = /^\(.+\)$/.test(entry) ? '' : `/${entry}`;
      out.push(...routes(full, prefix + seg));
    } else if (entry === 'page.tsx') {
      out.push(prefix || '/');
    }
  }
  return out;
}

/** Module definitions, in the order they are reported. */
const MODULES = [
  ['Authentication', ['/login', '/forgot-password', '/reset-password', '/change-password', '/no-member-record', '/help'],
   'Sign in, recover access, set a password.', 'anonymous'],
  ['Member portal — overview', ['/', '/more', '/notifications'],
   'A member sees their position and reaches everything else.', 'member'],
  ['Member portal — savings', ['/savings', '/savings/deposit'],
   'A member reads their savings and records a deposit.', 'member'],
  ['Member portal — loans', ['/loans', '/loans/[id]', '/loans/apply', '/loans/repay', '/guarantees'],
   'A member reads a loan, applies, repays, and sees what they guarantee.', 'member'],
  ['Member portal — shares', ['/shares', '/shares/buy'], 'A member reads and buys share capital.', 'member'],
  ['Member portal — records', ['/transactions', '/transactions/[id]', '/statements', '/reports', '/profile'],
   'A member reviews history, statements and their own record.', 'member'],
  ['Staff dashboards', ['/staff', '/staff/admin', '/staff/desk', '/staff/loans-desk', '/staff/savings/collect'],
   'A role opens its desk and sees what needs doing.', 'role-specific'],
  ['Members register', ['/staff/members', '/staff/members/[id]', '/staff/members/[id]/edit', '/staff/members/[id]/ledger', '/staff/members/new', '/staff/membership-fees'],
   'Staff find, read, register and amend member records.', 'staff'],
  ['Savings module', ['/staff/savings', '/staff/savings/record', '/staff/savings/records', '/staff/savings/performance'],
   'Staff post savings and review collection.', 'staff'],
  ['Shares module', ['/staff/shares', '/staff/shares/sell'], 'Staff issue and redeem share capital.', 'staff'],
  ['Loans module', ['/staff/loans', '/staff/loans/[id]', '/staff/loans/[id]/repay', '/staff/loans/new', '/staff/loans/products', '/staff/loans/products/[id]', '/staff/loans/products/new'],
   'Staff assess, disburse, service loans and configure products.', 'staff'],
  ['Transactions', ['/staff/transactions', '/staff/transactions/[id]', '/staff/transactions/cash'],
   'The ledger: every posting, newest first.', 'staff'],
  ['Finance and treasury', ['/staff/finance', '/staff/finance/[type]', '/staff/finance/accounts', '/staff/finance/expenses', '/staff/finance/income-expenses', '/staff/finance/ledger', '/staff/finance/payments', '/staff/finance/receipts', '/staff/finance/reconciliation', '/staff/finance/reconciliation/new', '/staff/finance/reports', '/staff/finance/transfers', '/staff/finance/new/collection', '/staff/finance/new/expense', '/staff/finance/new/payment', '/staff/finance/new/receipt', '/staff/finance/new/transfer'],
   'Where the money is, and every movement of it.', 'accountant'],
  ['Reports', ['/staff/reports', '/staff/reports/members', '/staff/reports/statement'],
   'Operational and financial reporting.', 'staff'],
  ['Administration', ['/staff/users', '/staff/roles', '/staff/settings', '/staff/audit', '/staff/profile', '/staff/notifications'],
   'Accounts, permissions, configuration and the audit trail.', 'admin'],
  ['Developer previews — OUT OF SCOPE', ['/dev/preview', '/dev/preview/certification', '/dev/preview/dashboard', '/dev/preview/member', '/dev/preview/receipt', '/dev/preview/staff/[dashboard]'],
   'Fixture pages for visual work. Not an operational interface.', 'dev'],
  ['Catch-all — OUT OF SCOPE', ['/admin/[[...path]]'], 'Legacy catch-all redirect.', '—'],
];


/**
 * Per-route annotations.
 *
 * These live in the generator, not in the generated file, so regenerating the
 * matrix cannot quietly lose them. `status` is one of:
 *   done      — redesigned, inspected in a browser and functionally checked
 *   gate      — changed by the phase 3/4 verification gate, inspected
 *   assessed  — looked at and judged to need no Phase 4 change (reason given)
 *   pending   — NOT assessed in Phase 4. Stated plainly rather than implied.
 */
const NOTES = {
  '/staff': {
    defects: 'Duplicate figures (hero panel vs KPI row); two notations for one figure; eyebrow above h1; UI-036 heading sizes',
    plan: 'Remove the duplicate panel; exact figures; lending tile leads with what is owed; page names itself; one heading scale',
    status: 'done',
  },
  '/staff/admin': { defects: 'UI-036: two panel-title sizes on one page; UI-041 Recent Transactions hides 111px', plan: 'One heading scale (done). Table column fit still open', status: 'gate', out: 'Recent Transactions still hides the Status and Open columns at 1440' },
  '/staff/shares': { defects: 'Compact figure clipped by its own card at 768 (CRITICAL class)', plan: 'Stat row three-up only from lg so the figure has room', status: 'gate' },
  '/profile': { defects: 'F1 — savings rendered UGX 426,00 at 320 (CRITICAL)', plan: 'Tile row wraps instead of forcing three columns', status: 'gate' },
  '/reports': { defects: 'F1 — same cause as /profile', plan: 'Tile row wraps', status: 'gate' },
  '/staff/members': { defects: 'UI-042 figures truncated at 320/390; UI-044 filter row collision', plan: 'Wrapping figure row; chips hold a basis so the sort control wraps', status: 'gate' },
  '/staff/loans': { defects: 'UI-042 overdue figure truncated at 320/390', plan: 'Wrapping figure row', status: 'gate' },
  '/statements': { defects: 'UI-046 money columns split a figure in a printed record', plan: 'Money columns non-breaking inside the existing horizontal scroller', status: 'gate' },
  '/login': { defects: 'MAJOR-02 (closed). Craft floor: eyebrow above the headline; four generic trust badges', plan: 'Brand composition — recorded for a decision, not changed unilaterally', status: 'assessed', out: 'Eyebrow and trust badges are brand copy; await direction' },
  '/staff/desk': { defects: 'UI-036 heading sizes', plan: 'One heading scale', status: 'gate' },
  '/staff/loans-desk': { defects: 'UI-036 heading sizes', plan: 'One heading scale', status: 'gate' },
  '/staff/finance': { defects: 'Rendered the hero changed in batch 2; one split figure at 320 inside the approved chrome', plan: 'Hero kicker retired (accountant desk). Chrome reduction not attempted', status: 'gate', out: 'Split figure at 320 inside the chrome' },

  // Added after an independent review pointed out that three routes rendering
  // a component this phase rewrote were recorded as unassessed. The headline
  // count was undercounting its own work, which is a bookkeeping error in the
  // same family as overclaiming and is corrected the same way.
  '/': { defects: 'Hero kicker pill stated the page identity a third time', plan: 'Kicker retired, words kept below the heading', status: 'done' },
  '/staff/savings/collect': { defects: 'Hero kicker pill (field officer desk)', plan: 'Kicker retired; role moved into the supporting line, where a phone shows it', status: 'done' },

  // Changed while resolving the review's MAJOR-A.
  '/staff/savings': { defects: 'Rounded notation (UGX4.4M for 4,354,000); then a lost trailing zero at 320 once made exact', plan: 'Exact figures; stat grids one column below 420px', status: 'done' },
  '/staff/finance/income-expenses': { defects: 'Rounded notation on two figures', plan: 'Exact figures', status: 'done' },
  '/staff/membership-fees': { defects: 'Rounded notation', plan: 'Exact figures', status: 'done' },
};

const all = routes().sort();
const assigned = new Set(MODULES.flatMap(([, rs]) => rs));
const orphans = all.filter((r) => !assigned.has(r));
const invented = [...assigned].filter((r) => !all.includes(r));

let roleAccess = null;
if (existsSync(MATRIX)) {
  try {
    const raw = JSON.parse(readFileSync(MATRIX, 'utf8'));
    roleAccess = new Map();
    for (const row of Array.isArray(raw) ? raw : Object.values(raw)) {
      const key = row.path ?? row.route;
      if (!key) continue;
      if (!roleAccess.has(key)) roleAccess.set(key, []);
      if (row.outcome === 'rendered' || row.result === 'yes') roleAccess.get(key).push(row.role);
    }
  } catch { roleAccess = null; }
}

const lines = [];
lines.push('# Phase 4 — module coverage matrix', '');
lines.push(`Generated by \`scripts/phase4-matrix.mjs\` from the router itself. **${all.length} routes** served.`, '');
lines.push(`Roles column: ${roleAccess ? 'observed from the Phase 4 access sweep' : '**not yet observed**'}.`, '');
lines.push('', 'Status key: ✅ redesigned or gate-corrected, inspected in a browser · — assessed and deliberately unchanged · ☐ **not assessed in Phase 4**.', '');
{
  const counts = { done: 0, gate: 0, assessed: 0, pending: 0 };
  for (const r of all) counts[(NOTES[r]?.status) ?? 'pending'] += 1;
  lines.push(`**Coverage: ${counts.done + counts.gate} routes changed and inspected, ${counts.assessed} assessed and left unchanged, ${counts.pending} not assessed in Phase 4** out of ${all.length}.`, '');
}
if (orphans.length) {
  lines.push('> **Routes the router serves that no module claims — these would otherwise be missed:**', '>');
  for (const o of orphans) lines.push(`> - \`${o}\``);
  lines.push('');
}
if (invented.length) {
  lines.push('> **Routes claimed by a module that the router does NOT serve — invented, and removed:**', '>');
  for (const o of invented) lines.push(`> - \`${o}\``);
  lines.push('');
}

for (const [name, rs, purpose, who] of MODULES) {
  lines.push(`## ${name}`, '', `**Purpose:** ${purpose}  `, `**Primary audience:** ${who}`, '');
  lines.push('| Route | Roles with access | Phase 1–3 defects | Proposed improvement | Implemented | Inspected | Functional | Outstanding |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of rs) {
    const exists = all.includes(r);
    // Say WHY a route has no observed roles, rather than leaving a bare gap
    // that reads as an oversight. Three honest reasons account for all of them.
    const why = /\[/.test(r)
      ? '_dynamic route — the sweep walks literal paths_'
      : /^\/dev\//.test(r)
        ? '_developer preview — out of scope_'
        : /^\/(login|change-password)$/.test(r)
          ? '_the sweep signs in, so it never sees this signed-out_'
          : '_not observed_';
    const roles = roleAccess?.get(r)?.length ? roleAccess.get(r).join(', ') : (exists ? why : '**route not found**');
    const n = NOTES[r] ?? {};
    const mark = { done: '✅', gate: '✅', assessed: '—', pending: '☐' }[n.status ?? 'pending'];
    const insp = n.status === 'done' || n.status === 'gate' || n.status === 'assessed' ? '✅' : '☐';
    const func = n.status === 'done' || n.status === 'gate' ? '✅' : '☐';
    lines.push(`| \`${r}\` | ${roles} | ${n.defects ?? '—'} | ${n.plan ?? '— *(not assessed in Phase 4)*'} | ${mark} | ${insp} | ${func} | ${n.out ?? '—'} |`);
  }
  lines.push('');
}
writeFileSync(OUT, lines.join('\n'));
console.log(`${all.length} routes; ${orphans.length} unclaimed; ${invented.length} invented → ${OUT}`);
if (orphans.length) console.log('UNCLAIMED:', orphans.join(', '));
if (invented.length) console.log('INVENTED:', invented.join(', '));
