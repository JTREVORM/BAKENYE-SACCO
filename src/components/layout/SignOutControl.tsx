import { Icon } from '@/components/ui/primitives';
import { clsx } from '@/lib/clsx';

/**
 * One sign-out control, in the two surfaces the product actually has.
 *
 * UI-048. The same action was presented six different ways: "Sign out" in the
 * staff header menu, the member rail and the member drawer, but "Log Out" on
 * three member pages; icons at 19px and 20px, one filled and one not; shapes
 * at `rounded-full`, `rounded-xl` and `rounded-2xl`; and two colour
 * treatments. A staff user on a phone had no sign-out in the drawer at all and
 * had to close it, find the avatar and open a dropdown.
 *
 * This owns the markup so those cannot drift apart again. It renders the same
 * `<form method="post" action="/auth/signout">` every caller already rendered:
 * **no authentication behaviour, handler, redirect or session logic changes
 * here.** Only how the control looks, where it is, and what it is called.
 *
 * On the colour: sign-out is no longer painted in the error red reserved for
 * destructive actions. Signing out destroys nothing — the member's record and
 * the SACCO's ledger are exactly as they were — and spending the danger colour
 * on it weakens the signal where it is genuinely needed, on a reversal or a
 * deletion. It is a plainly labelled, clearly separated action instead.
 */
export function SignOutControl({
  /** `rail` for the navy chrome, `menu` for a light dropdown. */
  surface,
  className,
}: {
  surface: 'rail' | 'menu';
  className?: string;
}) {
  const rail = surface === 'rail';
  return (
    <form method="post" action="/auth/signout">
      <button
        type="submit"
        {...(surface === 'menu' ? { role: 'menuitem' } : {})}
        className={clsx(
          'flex w-full items-center gap-3 rounded-xl px-3 text-left text-button-text transition-colors',
          // A full touch target in both surfaces: 44px, not the 38px the
          // member rail used.
          'min-h-touch-target-min py-2.5',
          rail
            ? 'text-white/75 hover:bg-white/10 hover:text-white'
            : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
          className,
        )}
      >
        <Icon name="logout" size={20} filled={false} />
        Sign out
      </button>
    </form>
  );
}
