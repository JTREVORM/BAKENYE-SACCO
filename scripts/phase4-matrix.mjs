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
lines.push(`Roles column: ${roleAccess ? 'observed from the Phase 4 access sweep' : '**not yet observed** — the access sweep had not finished when this was generated'}.`, '');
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
    const roles = roleAccess?.get(r)?.length ? roleAccess.get(r).join(', ') : (exists ? '_pending sweep_' : '**route not found**');
    lines.push(`| \`${r}\` | ${roles} | — | — | ☐ | ☐ | ☐ | — |`);
  }
  lines.push('');
}
writeFileSync(OUT, lines.join('\n'));
console.log(`${all.length} routes; ${orphans.length} unclaimed; ${invented.length} invented → ${OUT}`);
if (orphans.length) console.log('UNCLAIMED:', orphans.join(', '));
if (invented.length) console.log('INVENTED:', invented.join(', '));
