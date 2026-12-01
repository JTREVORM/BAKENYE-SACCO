/* ---------------------------------------------------------------------------
 * Skip to content
 *
 * Both shells put the navigation before the content in the DOM, which is the
 * right order — but it means a keyboard user passes every nav item before
 * reaching the page. Measured on `/staff/members`: the first fourteen Tab
 * stops are the brand link and thirteen nav items, on every page, every time.
 * For a cashier working by keyboard that is the same fourteen presses before
 * each task, all day.
 *
 * WCAG 2.2 2.4.1 Bypass Blocks. The link is the first thing in the tab order,
 * invisible until it has focus, and visible the moment it does — a skip link
 * that stays hidden while focused is the common way to get this wrong.
 * ------------------------------------------------------------------------- */
export function SkipLink({ targetId = 'main-content' }: { targetId?: string }) {
  return (
    <a
      href={`#${targetId}`}
      className="
        sr-only
        focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4
        focus-visible:z-[100] focus-visible:flex focus-visible:h-touch-target-min
        focus-visible:items-center focus-visible:rounded-full focus-visible:bg-ink
        focus-visible:px-5 focus-visible:text-button-text focus-visible:font-semibold
        focus-visible:text-on-primary focus-visible:shadow-pop
        focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-secondary-fixed-dim
      "
    >
      Skip to main content
    </a>
  );
}
