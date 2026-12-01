/**
 * The money probe's in-page detection, as one shared function.
 *
 * It lives here, and not inside `ui-audit-money.mjs`, so that the negative
 * controls in `scripts/ui-audit-selftest.mjs` exercise *this exact code*.
 * A self-test that re-implements the logic it is testing proves nothing about
 * the probe that actually guards the release — it only proves that two copies
 * of a belief agree with each other.
 *
 * Everything inside `moneyProbe` runs in the browser, so it may use no imports
 * and no closure variables.
 */
export const moneyProbe = () => {
  // The whole string must be an amount and nothing else: an optional sign,
  // the currency, and grouped digits. A sentence that mentions an amount is
  // not a figure that can be 'split'.
  const MONEY_ONLY = /^[+-]?UGX\s?[\d,]+(\.\d+)?[KMB]?$/;
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    // Only leaf-ish nodes: an element whose own direct text carries the amount.
    // The element's own text must BE the amount, not merely contain one.
    //
    // An earlier version accepted any element whose text matched, which made
    // every card that holds a figure *and* a caption look like a split figure:
    // "UGX 104,568,166.69As at 01 Dec 2026" laid out on two lines is a card
    // doing its job, not a broken number. That over-reporting is the same
    // artefact class that produced phase 1's phantom clipped-text count, so
    // the rule here is strict: direct text nodes only, and nothing else of
    // substance inside.
    const own = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent)
      .join('')
      .trim();
    const whole = (el.textContent ?? '').trim();
    // Allowed: a bare node, or one whose children are purely presentational
    // spans that together spell the same amount (`Money` renders the compact
    // prefix that way).
    // The compact form renders its currency in a child span —
    // `<span><span>UGX</span>3.5M</span>` — so the outer element has BOTH its
    // own text and a child. An earlier rule required `own === ''` for the
    // child case, which skipped every compact figure in the product. That
    // blind spot was hiding a real one: at 768px `/staff/shares` clipped
    // `UGX 3.5M` by 6px against its own card, and the probe said the page was
    // clean. Accept an element whose children are purely presentational
    // (no grandchildren) and whose combined text is an amount.
    const presentationalChildren =
      el.children.length <= 2 && [...el.children].every((c) => c.children.length === 0);
    const text = own === whole
      ? own
      : (presentationalChildren && whole.length <= 24 ? whole : '');
    if (!text || text.length > 24 || !MONEY_ONLY.test(text)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;

    const fontSize = parseFloat(cs.fontSize);
    const lineHeight = parseFloat(cs.lineHeight) || fontSize * 1.3;

    // Line count by range geometry — what the browser actually laid out.
    //
    // Clustered with a tolerance, not counted by distinct rounded tops. "UGX"
    // and its digits are frequently laid out as two font runs with slightly
    // different ascents, so their client rects start a pixel or two apart on
    // the *same* line; and the compact form renders its prefix in a smaller
    // span whose rect is shorter still. Counting distinct tops called all of
    // those two-line, which survived `white-space: nowrap` and would have had
    // me "fixing" wraps that do not exist.
    let lines = 1;
    try {
      const r = document.createRange();
      r.selectNodeContents(el);
      const tops = Array.from(r.getClientRects())
        .filter((b) => b.width > 0 && b.height > 0)
        .map((b) => b.top)
        .sort((a, b) => a - b);
      const gap = Math.max(4, lineHeight * 0.6);
      lines = tops.length ? 1 : 1;
      for (let i = 1; i < tops.length; i += 1) if (tops[i] - tops[i - 1] > gap) lines += 1;
    } catch { /* leave at 1 */ }

    // What is measured is the TEXT'S INK, not the element's box.
    //
    // This is the correction that matters most in this file. An element with
    // `white-space: nowrap` keeps a box that fits neatly inside its parent
    // while the text itself sticks out of it, so every earlier version of this
    // walk — which compared `el.getBoundingClientRect()` against its clipping
    // ancestors — was structurally incapable of seeing the defect it exists to
    // find. It passed three real digit losses: a member's savings reading
    // `UGX 426,00` on /profile at 320px, the share price reading `UGX 10,00`
    // on /staff/shares at 768px, and a hero figure thrown out of its panel.
    // An independent review found all three at routes and widths this probe
    // already covered. `Range.getBoundingClientRect()` is the ink.
    //
    // And loss does not require an `overflow` property. On /profile nothing
    // clipped anything: the next tile in the row is opaque and later in paint
    // order, so it simply painted over the final digit. So this asks three
    // questions, not one.
    const range = document.createRange();
    range.selectNodeContents(el);
    const ink = range.getBoundingClientRect();

    let clipped = false;
    let reason = null;

    // Is anything between here and the document able to scroll sideways? If
    // so the reader can reach the text and none of the tests below apply.
    // Checked FIRST, because the member statement's table lives in a real
    // horizontal scroller: its cells sit well past the viewport edge and are
    // perfectly reachable, and a past-the-viewport test that ran before this
    // one called six of them lost.
    let reachableByScrolling = false;
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      const ncs = getComputedStyle(node);
      if (/auto|scroll/.test(ncs.overflowX) && node.scrollWidth - node.clientWidth > 1) {
        reachableByScrolling = true;
        break;
      }
    }

    // (a) past the viewport — the glyphs are not drawn at all.
    const docW = document.documentElement.clientWidth;
    if (!reachableByScrolling && ink.right > docW + 1 && document.documentElement.scrollWidth <= docW + 1) {
      clipped = true; reason = 'past the viewport edge';
    }

    // (b) cut by an ancestor that clips.
    if (!clipped && !reachableByScrolling) {
      for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
        const ncs = getComputedStyle(node);
        if (/auto|scroll/.test(ncs.overflowX)) break; // reachable by scrolling
        const clips = /hidden|clip/.test(ncs.overflowX) || ncs.textOverflow === 'ellipsis';
        if (!clips) continue;
        const box = node.getBoundingClientRect();
        if (ink.right > box.right + 1 || ink.left < box.left - 1) {
          clipped = true; reason = 'cut by a clipping ancestor';
        }
        break;
      }
    }

    // (c) painted over by an opaque element that comes later. No overflow
    //     property is involved; the digit is simply covered up.
    if (!clipped && !reachableByScrolling && ink.right > el.getBoundingClientRect().right + 1) {
      const probeX = Math.min(ink.right - 2, docW - 1);
      const probeY = ink.top + ink.height / 2;
      const top = document.elementFromPoint(probeX, probeY);
      if (top && !el.contains(top) && top !== el) {
        const tcs = getComputedStyle(top);
        const bgc = tcs.backgroundColor || '';
        const alpha = (bgc.match(/rgba?\(([^)]+)\)/)?.[1]?.split(',')[3] ?? '1').trim();
        if (bgc && !/rgba\(0, 0, 0, 0\)/.test(bgc) && Number(alpha) > 0.5) {
          clipped = true; reason = 'painted over by an opaque sibling';
        }
      }
    }

    // (d) silently shortened with an ellipsis. The reader is shown `UGX 2,50…`
    //     and nothing tells them digits were dropped.
    if (!clipped && !reachableByScrolling) {
      for (let node = el; node && node !== document.body; node = node.parentElement) {
        const ncs = node === el ? cs : getComputedStyle(node);
        if (ncs.textOverflow === 'ellipsis' && node.scrollWidth - node.clientWidth > 1) {
          clipped = true; reason = 'shortened with an ellipsis';
          break;
        }
      }
    }

    // (e) a meaningful sign cut off the front. `-UGX 1,966,666.66` rendered as
    //     `UGX 1,966,666.66` is not a clipped figure, it is the opposite
    //     figure, and nothing on screen says so.
    const signed = /^[-+]/.test(text);
    let signLost = false;
    if (signed) {
      for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
        const ncs = getComputedStyle(node);
        if (/auto|scroll/.test(ncs.overflowX)) break;
        if (!/hidden|clip/.test(ncs.overflowX) && ncs.textOverflow !== 'ellipsis') continue;
        const box = node.getBoundingClientRect();
        if (ink.left < box.left - 1) { signLost = true; clipped = true; reason = 'the sign is cut off'; }
        break;
      }
    }

    // (f) the rendered digits disagree with the underlying value, where the
    //     DOM states it. A figure can be perfectly laid out and still wrong.
    const expected = el.getAttribute('data-money-expected');
    const wrongDigits = !!expected && expected.trim() !== text;

    // Overflowing a parent without losing a digit is worth knowing too, but it
    // is not the same defect and is reported separately.
    const parent = el.parentElement?.getBoundingClientRect();
    const escapes = parent && !reachableByScrolling ? Math.round(ink.right - parent.right) : 0;

    out.push({
      text: text.slice(0, 40),
      tag: el.tagName.toLowerCase(),
      cls: (el.getAttribute('class') ?? '').slice(0, 70),
      fontSize: Math.round(fontSize * 10) / 10,
      lines,
      // Present only in fixtures, so a control can be addressed by name rather
      // than by its text — two cases may legitimately show the same figure.
      caseId: el.getAttribute('data-case') || undefined,
      clipped,
      reason,
      signLost,
      wrongDigits,
      expected: expected || undefined,
      escapesParent: escapes > 1 ? escapes : 0,
      split: lines > 1,
      tiny: fontSize < 12,
    });
  }
  // One row per distinct class AND defect shape, so a 143-row ledger does not
  // drown the report.
  //
  // Every defect flag belongs in the key. An earlier version keyed on
  // `cls|clipped|split|tiny` only, which silently merged a defective element
  // into a clean one that happened to share a class — so a figure whose digits
  // disagreed with its stated value was folded into a row that reported
  // nothing wrong. A grouping that can hide a defect is as bad as a check that
  // cannot see one.
  const seen = new Map();
  for (const r of out) {
    const k = [r.cls, r.caseId, r.clipped, r.reason, r.split, r.tiny, r.signLost, r.wrongDigits, r.escapesParent > 0]
      .join('|');
    if (!seen.has(k)) seen.set(k, { ...r, count: 1 });
    else seen.get(k).count += 1;
  }
  return [...seen.values()];
};
