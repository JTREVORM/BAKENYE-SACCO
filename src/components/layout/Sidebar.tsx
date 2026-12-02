'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { clsx } from '@/lib/clsx';
import { Icon } from '@/components/ui/primitives';
import { ScrollArea } from '@/components/ui/scroll';
import type { NavItem } from '@/lib/rbac';
import { useBrand } from '@/components/brand/BrandProvider';
import { RailBackdrop } from './RailBackdrop';
import { SignOutControl } from './SignOutControl';
import { splitName } from '@/lib/sacco-brand';
import { useMobileNavigationDialog } from '@/components/ui/useMobileNavigationDialog';

/**
 * The persistent navigation rail.
 *
 * Deep navy, with the SACCO's own landscape photograph washed into the foot of
 * it: the chrome recedes so the white content cards read as the subject of the
 * screen, and the product keeps a recognisable silhouette at a glance. The
 * active item is a lifted white-on-navy pill with a gold edge marker and a gold
 * icon — the marker is what survives when the pill washes out on a dim outdoor
 * phone screen.
 *
 * Below `md` the same list becomes a slide-in drawer, and it is the whole of
 * the mobile navigation. It never covers the whole screen: it is 300px wide
 * with the page dimmed behind, so the user keeps their place.
 */
export function Sidebar({
  items,
  open,
  onClose,
  collapsed = false,
}: {
  items: readonly NavItem[];
  open: boolean;
  onClose: () => void;
  /** Desktop only: the rail narrows to an icon column. The drawer ignores it. */
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const dialogRef = useMobileNavigationDialog(open);

  function isActive(href: string) {
    if (href === '/staff') return pathname === '/staff';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  // Close the drawer on navigation and on Escape.
  useEffect(() => {
    onClose(); /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [pathname]);

  function navList(tight: boolean) {
    return (
    // Twelve sections with sub-items open under the active one will outrun a
    // 600px-tall laptop viewport, so the rail scrolls — with the dark-surface
    // scrollbar and a chevron at whichever end still has something on it.
    <nav className="flex min-h-0 flex-1 flex-col" aria-label="Sections">
      <ScrollArea
        controls="edge"
        tone="dark"
        wrapperClassName="flex-1"
        className={clsx('space-y-0.5 py-5', tight ? 'px-2.5' : 'px-3')}
      >
        {items.map((item) => {
          const active = isActive(item.href) || (pathname === '/staff' && item.label === 'Dashboard');
          const children = item.children ?? [];

          return (
            <div key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                title={tight ? item.label : undefined}
                className={clsx(
                  'group relative flex min-h-[46px] items-center gap-3 overflow-hidden rounded-xl text-button-text transition-colors duration-150',
                  tight ? 'justify-center px-0' : 'px-3.5',
                  active
                    ? 'bg-white/[0.16] text-white ring-1 ring-inset ring-white/25'
                    : 'text-white/65 hover:bg-white/[0.07] hover:text-white',
                )}
              >
                {/* The gold rail marker.
                 *
                 * This element was briefly removed, on the reasoning that a bar
                 * down one side of a rounded box is a shape the product uses
                 * nowhere else. That reasoning was wrong here, for two reasons
                 * that only reading the dashboards' CSS modules shows.
                 *
                 * The bar is not drawn by this span. `SuperAdminDashboard.module.css:6`
                 * draws it as `inset -2px 0 #e9b72c` on the link itself, and
                 * that module reaches /staff/admin, /staff/desk, /staff/finance,
                 * /staff/loans-desk and /staff/savings/collect. Deleting the
                 * span removed the marker only on the routes that module does
                 * not reach, so the product ended up marking its active item
                 * two different ways.
                 *
                 * Worse, line 7 of that module styles
                 * `a[aria-current='page'] > span:first-child` — this span —
                 * with `height: 36px; background: #ffc324`. With the span gone
                 * the selector matched the icon instead and painted a gold
                 * block behind a gold glyph: 1.16:1, an unreadable icon on the
                 * five busiest staff screens.
                 *
                 * Those modules are the approved chrome, which
                 * `StaffDashboard.module.css:1` says is composed and never
                 * edited. So the marker stays until someone decides to change
                 * the chrome itself — see UI-029 in the issue register. */}
                <span
                  aria-hidden="true"
                  className={clsx(
                    'bg-gold-gradient absolute left-0 top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-r-full transition-opacity',
                    active ? 'opacity-100' : 'opacity-0',
                  )}
                />
                <Icon
                  name={item.icon}
                  size={21}
                  filled={active}
                  className={clsx(
                    'shrink-0 transition-colors',
                    active ? 'text-secondary-fixed-dim' : 'text-white/55 group-hover:text-white',
                  )}
                />
                {tight ? (
                  <span className="sr-only">{item.label}</span>
                ) : (
                  <span className="truncate">{item.label}</span>
                )}
              </Link>

              {/* Sub-sections appear only while their parent is the open section,
                so the rail stays a scannable list. */}
              {active && children.length > 0 && !tight ? (
                <ul className="ml-6 mt-1 space-y-0.5 border-l border-white/15 pl-3">
                  {children.map((child) => {
                    // A child is current on its own page and on the pages under
                    // it - a new transfer is still "Transfers" - except the one
                    // that shares its parent's address, which would otherwise
                    // light up on every page in the section.
                    const childActive =
                      pathname === child.href ||
                      (child.href !== item.href && pathname.startsWith(`${child.href}/`));
                    return (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          aria-current={childActive ? 'page' : undefined}
                          className={clsx(
                            'flex min-h-[38px] items-center gap-2 rounded-lg px-3 text-label-md transition-colors',
                            childActive
                              ? 'text-secondary-fixed-dim'
                              : 'text-white/55 hover:bg-white/[0.07] hover:text-white',
                          )}
                        >
                          <Icon name={child.icon} size={17} filled={childActive} />
                          <span className="truncate">{child.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}
      </ScrollArea>
    </nav>
    );
  }

  return (
    <>
      {/* Desktop: always present. */}
      <aside
        data-sidebar
        data-collapsed={collapsed}
        className={clsx(
          'bg-ink-gradient relative isolate z-40 hidden h-full shrink-0 flex-col transition-[width] duration-200 md:flex',
          collapsed ? 'w-[76px]' : 'w-sidebar',
        )}
      >
        <RailBackdrop />
        <BrandLockup collapsed={collapsed} />
        {navList(collapsed)}
        <SidebarFooter collapsed={collapsed} />
      </aside>

      {/* Mobile: slide-in drawer. */}
      <dialog
        ref={dialogRef}
        aria-label="Navigation"
        aria-modal="true"
        onCancel={e => { e.preventDefault(); onClose(); }}
        className={clsx(
          'fixed inset-0 z-50 m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 bg-transparent p-0 backdrop:bg-transparent md:hidden',
          open ? 'pointer-events-auto' : 'pointer-events-none',
        )}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={onClose}
          className={clsx(
            'absolute inset-0 bg-ink/60 backdrop-blur-[2px] transition-opacity duration-200',
            open ? 'opacity-100' : 'opacity-0',
          )}
        />
        <div
          className={clsx(
            'bg-ink-gradient absolute inset-y-0 left-0 isolate flex w-[300px] max-w-[86vw] flex-col shadow-pop transition-transform duration-200 ease-out',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <RailBackdrop />
          <BrandLockup onClose={onClose} />
          {navList(false)}
          {/* UI-048, the discoverability half.
              A staff user on a phone had no way to sign out from here: they
              had to close the drawer, find the avatar in the header and open a
              dropdown, while a member signing out from their drawer had the
              control in front of them. This posts to the same
              `/auth/signout` form the header menu already posts to — a second
              route to an existing action, not a change to the action. */}
          <div className="shrink-0 border-t border-white/10 p-3">
            <SignOutControl surface="rail" />
          </div>
          <SidebarFooter />
        </div>
      </dialog>
    </>
  );
}

/** Crest + the full organisation name, wrapped to two lines. */
function BrandLockup({ onClose, collapsed = false }: { onClose?: () => void; collapsed?: boolean }) {
  const brand = useBrand();
  const [nameTop, nameBottom] = splitName(brand.legalName);

  if (collapsed) {
    return (
      <div className="flex shrink-0 justify-center border-b border-white/10 px-2 py-4">
        <Link href="/staff" title={brand.legalName} aria-label={brand.legalName}>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white p-0.5 shadow-[0_2px_10px_rgba(4,16,40,0.45)] ring-2 ring-secondary-fixed-dim/70">
            <Image
              src="/brand/bnd-logo.png"
              alt=""
              width={44}
              height={44}
              priority
              className="h-full w-full rounded-full object-contain"
            />
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-white/10 px-4 py-4">
      <Link href="/staff" className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-[0_2px_10px_rgba(4,16,40,0.45)] ring-2 ring-secondary-fixed-dim/70">
          <Image
            src="/brand/bnd-logo.png"
            alt=""
            width={44}
            height={44}
            priority
            className="h-full w-full rounded-full object-contain"
          />
        </span>
        <span className="min-w-0">
          <span className="block text-[12.5px] font-bold uppercase leading-[1.25] tracking-[0.01em] text-white">
            {nameTop}
            <br />
            {nameBottom}
          </span>
          <span className="text-secondary-fixed-dim mt-0.5 block text-[11px] font-medium italic leading-snug">
            {brand.motto}
          </span>
        </span>
      </Link>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Icon name="close" size={20} />
        </button>
      ) : null}
    </div>
  );
}

/**
 * The motto, as a signed-off plaque at the foot of the rail.
 *
 * `mt-auto` rather than absolute positioning so it never overlaps the nav list
 * when the list is long enough to scroll.
 */
function SidebarFooter({ collapsed = false }: { collapsed?: boolean }) {
  if (collapsed) {
    return (
      <div className="mt-auto flex shrink-0 justify-center px-2 pb-4 pt-3">
        <span
          title="Stronger Members, Brighter Futures"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-secondary-fixed-dim/30 bg-white/[0.07]"
        >
          <Icon name="eco" size={20} className="text-secondary-fixed-dim/80" filled={false} />
        </span>
      </div>
    );
  }

  // The crest is not repeated here.
  //
  // This plaque used to carry a second copy of the SACCO's crest, 40px below
  // the one in the lockup at the top of the same 280px column — the same mark
  // twice in one eyeful, under a *different* tagline from the one the lockup
  // shows. Both phrases are the SACCO's own words and both are kept; the
  // duplicate mark is not a word and has gone, which also lets the plaque sit
  // on one line instead of two.
  return (
    <div className="mt-auto shrink-0 px-3 pb-4 pt-3">
      <div className="flex items-center gap-2.5 rounded-2xl border border-secondary-fixed-dim/30 bg-white/[0.07] px-3 py-2.5">
        <Icon
          name="eco"
          size={18}
          className="shrink-0 text-secondary-fixed-dim/80"
          filled={false}
        />
        <p className="min-w-0 flex-1 text-[12px] font-semibold leading-snug text-secondary-fixed">
          Stronger Members, Brighter Futures
        </p>
      </div>
    </div>
  );
}
