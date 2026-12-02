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
  // The occlusion check may scroll elements into view; put the page back
  // afterwards so a probe never changes what the next measurement sees.
  const scroll0 = { x: window.scrollX, y: window.scrollY };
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
    const bare = own === whole
      ? own
      : (presentationalChildren && whole.length <= 24 ? whole : '');

    // An amount inside a longer string still has to be readable.
    //
    // Until an independent review proved otherwise, this probe accepted an
    // element only when its WHOLE text was an amount — so every figure that
    // shares a line with anything else was never examined by any check. The
    // review demonstrated it with four defects shaped like this product's own
    // markup, including "1 loan running · 1 overdue · UGX 800,000 lent"
    // truncated to "UGX 800,00". A lost trailing zero, reported clean. On
    // /staff roughly one monetary occurrence in five sits in mixed text.
    //
    // So when the element's text is not itself an amount, each amount inside
    // it is located in the text node and measured on its own, by walking a
    // Range over exactly those characters.
    let text = bare;
    let ink = null;
    let inkRange = null;
    if (!text || !MONEY_ONLY.test(text)) {
      if (whole.length > 400) continue;
      const AMOUNT = /[+-]?UGX\s?[\d,]+(?:\.\d+)?[KMB]?/g;
      let found = null;
      for (const node of el.childNodes) {
        if (node.nodeType !== 3) continue;
        const t = node.textContent ?? '';
        AMOUNT.lastIndex = 0;
        const m = AMOUNT.exec(t);
        if (!m) continue;
        const r = document.createRange();
        r.setStart(node, m.index);
        r.setEnd(node, m.index + m[0].length);
        const box = r.getBoundingClientRect();
        if (box.width === 0) continue;
        found = { t: m[0], box, range: r };
        break;
      }
      if (!found) continue;
      text = found.t;
      ink = found.box;
      inkRange = found.range;
    }
    if (!text || !MONEY_ONLY.test(text)) continue;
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
    if (!ink) {
      const range = document.createRange();
      range.selectNodeContents(el);
      ink = range.getBoundingClientRect();
    }

    let clipped = false;
    let reason = null;
    let needsEye = false;
    let eyeReason = null;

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
    //     Both edges are probed, not only the right one. The earlier version
    //     fired only when the ink ran past the element's right edge and
    //     hit-tested a single point there, so a figure whose FIRST glyphs were
    //     covered was invisible to it — and losing "UGX 104," off the front is
    //     no better than losing a zero off the back.
    if (!clipped && !reachableByScrolling) {
      // Both ends of the INK are probed, always — not only when the ink
      // escapes its own box: an overlay covers a figure where it stands.
      //
      // The element is scrolled into view first, because `elementFromPoint`
      // answers only inside the viewport and returns null everywhere else —
      // without this the check was silently inert below the fold, which on a
      // real page is most of it.
      //
      // A zero-size or invisible box is skipped: a rect at (0,0) hit-tests
      // into the sticky header and reports a cover that is not there.
      //
      // And the result must survive a SECOND measurement. These dashboards
      // stream their panels in through Suspense, so the page is still settling
      // while the probe walks it, and an ink rectangle measured a moment ago
      // can point somewhere else by the time it is hit-tested. Three
      // consecutive runs gave 0, 0 and 3 "occlusions" on one route. A gate
      // that answers differently each run is not a gate. Measuring twice keeps
      // the real finding — this check is how the lost trailing zero on
      // /staff/savings was caught — and drops the ghosts.
      const hitOnce = () => {
        const r2 = document.createRange();
        if (inkRange) { r2.setStart(inkRange.startContainer, inkRange.startOffset); r2.setEnd(inkRange.endContainer, inkRange.endOffset); }
        else r2.selectNodeContents(el);
        const box = r2.getBoundingClientRect();
        if (box.width <= 1 || box.height <= 1) return null;
        if (box.bottom < 0 || box.top > window.innerHeight) return null;
        const y = box.top + box.height / 2;
        for (const rawX of [box.left + 2, box.right - 2]) {
          const x = Math.max(Math.min(rawX, docW - 1), 1);
          const top = document.elementFromPoint(x, y);
          if (!top || top === el || el.contains(top) || top.contains(el)) continue;
          const tcs = getComputedStyle(top);
          const bgc = tcs.backgroundColor || '';
          const alpha = (bgc.match(/rgba?\(([^)]+)\)/)?.[1]?.split(',')[3] ?? '1').trim();
          if (bgc && !/rgba\(0, 0, 0, 0\)/.test(bgc) && Number(alpha) > 0.5) return top;
        }
        return null;
      };

      const visible = ink.width > 1 && ink.height > 1 && el.getClientRects().length > 0;
      if (visible) {
        if (ink.bottom < 0 || ink.top > window.innerHeight) {
          el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
        }
        // Reported, but NOT as a gate failure.
        //
        // This check found a real defect — the lost trailing zero on
        // /staff/savings — and it cannot be made deterministic on this
        // product. These dashboards stream panels in through Suspense, and
        // even after waiting for the network and for the document height to
        // hold still, repeated runs disagreed about /staff/admin: 2, then 1,
        // then 0 "occlusions" on a figure that direct hit-testing and two
        // screenshots both show is clean.
        //
        // A gate that answers differently each run is not a gate; a check that
        // once caught a lost digit should not be deleted either. So it reports
        // `needsEye`, which the audit prints in its own section for a person
        // to confirm, and the blocking signal for "this figure does not fit
        // its container" is `escapesParent`, which is deterministic.
        const first = hitOnce();
        if (first && hitOnce() === first) {
          needsEye = true;
          eyeReason = 'may be painted over by an opaque sibling — confirm by eye';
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

    // (g) misleadingly abbreviated.
    //
    //     `UGX3.5M` for 3,450,000 overstates by 50,000, and when a sibling
    //     screen shows the same quantity exactly, a reader has two different
    //     numbers for one fact. The standard bans it outright, and the ban had
    //     no check behind it — which is how four screens kept shipping rounded
    //     figures after the overview stopped.
    //
    //     A chart axis is the documented exception: its scale is labelled and
    //     abbreviating it is conventional, so anything inside an <svg> is left
    //     alone.
    const inChart = !!el.closest('svg');
    const abbreviated = !inChart && /[KMB]$/.test(text.replace(/\s+$/, ''));

    // (f) the rendered digits disagree with the underlying value, where the
    //     DOM states it. A figure can be perfectly laid out and still wrong.
    const expected = el.getAttribute('data-money-expected');
    const wrongDigits = !!expected && expected.trim() !== text;

    // Overflowing a parent without losing a digit is worth knowing too, but it
    // is not the same defect and is reported separately.
    // A figure whose ink leaves its own container by more than a couple of
    // pixels is not decoration going astray — it is a number the container
    // cannot hold, and the next opaque thing in the paint order will cover it.
    // This is the deterministic form of the occlusion signal above, and it is
    // what blocks: it is measured from geometry alone, with no hit-testing and
    // no dependence on when the page settled.
    // Escape is measured against the box a READER perceives — the nearest
    // ancestor that actually paints something, by background or border — not
    // against the immediate parent.
    //
    // The immediate parent is often a layout wrapper with no width of its own,
    // so measuring against it reported the Loans Outstanding figure as
    // escaping by 29px on a tile where it visibly sits well inside the card.
    // A blocking signal that fires on a figure a person can read in full is
    // the fastest way to get a gate ignored.
    let frame = null;
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      const ncs = getComputedStyle(node);
      const painted = (ncs.backgroundColor && !/rgba\(0, 0, 0, 0\)/.test(ncs.backgroundColor))
        || (parseFloat(ncs.borderTopWidth) > 0 || parseFloat(ncs.borderLeftWidth) > 0)
        || /hidden|clip/.test(ncs.overflowX);
      if (painted) { frame = node.getBoundingClientRect(); break; }
    }
    const escapesFrame = frame && !reachableByScrolling
      ? Math.max(Math.round(ink.right - frame.right), Math.round(frame.left - ink.left))
      : 0;

    // Two different facts, both worth having.
    //
    // `escapesParent` is whether the text left its immediate container — what
    // `white-space: nowrap` causes on an inline element, where the element's
    // own box IS its ink and only the parent constrains it. Informational: the
    // figure may still read perfectly, spilling onto the card behind it.
    //
    // `escapesFrame` is whether it left the box a READER perceives — the
    // nearest ancestor that paints a background, border or clip. That is what
    // blocks, because past that edge something opaque is waiting.
    const parentBox = el.parentElement?.getBoundingClientRect();
    const escapesParent = parentBox && !reachableByScrolling
      ? Math.max(Math.round(ink.right - parentBox.right), Math.round(parentBox.left - ink.left))
      : 0;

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
      needsEye,
      eyeReason,
      signLost,
      wrongDigits,
      abbreviated,
      expected: expected || undefined,
      escapesParent: escapesParent > 1 ? escapesParent : 0,
      escapesFrame: escapesFrame > 1 ? escapesFrame : 0,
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
    const k = [r.cls, r.caseId, r.text, r.clipped, r.reason, r.needsEye, r.split, r.tiny, r.signLost, r.wrongDigits, r.abbreviated, r.escapesParent > 0, r.escapesFrame > 0]
      .join('|');
    if (!seen.has(k)) seen.set(k, { ...r, count: 1 });
    else seen.get(k).count += 1;
  }
  window.scrollTo(scroll0.x, scroll0.y);
  return [...seen.values()];
};
