/**
 * Whether a focus indicator can actually be seen.
 *
 * Shared by `ui-audit-keyboard.mjs` and `ui-audit-selftest.mjs` for the same
 * reason the money probe is shared: a self-test that re-implements the logic
 * it tests proves only that two copies of a belief agree.
 *
 * The first version of this asked whether an outline *existed*:
 *
 *   (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) ||
 *   /inset|rgb/.test(s.boxShadow || '')
 *
 * Both clauses pass an invisible indicator. `outline: 2px solid transparent`
 * satisfies the first. A computed shadow serialising to
 * `rgba(0, 0, 0, 0) 0px 0px 0px 0px` satisfies the second, because the string
 * contains "rgb". An independent review demonstrated it on the product: the
 * staff header's global search computed to `outline: solid 2px rgba(0,0,0,0)`
 * and its focused and unfocused screenshots were pixel-identical.
 */
export const isTransparent = (c) => {
  if (!c) return true;
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return false;
  const parts = m[1].split(',').map((x) => x.trim());
  return parts.length > 3 && Number(parts[3]) === 0;
};

export const hasRing = (s) => {
  const outline =
    s.outlineStyle !== 'none' &&
    parseFloat(s.outlineWidth) > 0 &&
    !isTransparent(s.outlineColor);
  const shadow =
    !!s.boxShadow &&
    s.boxShadow !== 'none' &&
    /rgb/.test(s.boxShadow) &&
    !isTransparent(s.boxShadow.match(/rgba?\([^)]+\)/)?.[0]);
  return outline || shadow;
};
