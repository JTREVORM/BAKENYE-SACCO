'use client';

import { useEffect, useRef } from 'react';

/**
 * The same native dialog focus/inertness behaviour as `Modal`, while keeping
 * the existing navigation drawer's layout and closing it on desktop.
 *
 * Focus restoration is the native dialog's own: measured, Escape closes the
 * drawer and `document.activeElement` is back on the menu button. The guard
 * below is belt and braces for the path React takes — `onCancel` calls
 * `preventDefault()`, so the drawer is closed programmatically by this effect
 * rather than by the browser, and a programmatic `close()` is the case where
 * restoration is least guaranteed.
 *
 * The `close` listener is registered in its own mount-only effect on purpose.
 * Registered inside the effect below, React's cleanup removes it *before* that
 * same cleanup calls `dialog.close()` — so the listener would never hear the
 * close it was written for. That ordering was confirmed in the browser before
 * it was changed.
 */
export function useMobileNavigationDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Mount-only: must outlive the open/close effect's cleanup.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const restore = () => {
      const previous = opener.current;
      opener.current = null;
      if (!previous || !previous.isConnected) return;
      // Only reclaim focus if closing dropped it. If the browser already put
      // it back, or something else took it deliberately, leave it alone.
      const landed = document.activeElement;
      if (landed && landed !== document.body && landed !== document.documentElement) return;
      previous.focus({ preventScroll: true });
    };
    dialog.addEventListener('close', restore);
    return () => dialog.removeEventListener('close', restore);
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const mobile = window.matchMedia('(max-width: 767px)');
    const sync = () => {
      if (open && mobile.matches) {
        if (!dialog.open) {
          const active = document.activeElement;
          opener.current = active instanceof HTMLElement && active !== document.body ? active : null;
          dialog.showModal();
        }
      } else if (dialog.open) {
        dialog.close();
      }
    };
    sync();
    mobile.addEventListener('change', sync);
    return () => {
      mobile.removeEventListener('change', sync);
      if (dialog.open) dialog.close();
    };
  }, [open]);

  return ref;
}
