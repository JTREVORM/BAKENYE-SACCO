'use client';

import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/form';

/**
 * Sign out, as a full-width control on a page rather than in the chrome.
 *
 * UI-048: this defaulted to "Log Out" while the chrome said "Sign out", so the
 * same action had two names in one product. It says "Sign out" now, and drops
 * the error-red treatment for the same reason `SignOutControl` does — signing
 * out destroys nothing, and the danger colour is worth keeping for actions
 * that do.
 *
 * Deliberately a server action rather than a browser `supabase.auth.signOut()`.
 * Calling the client SDK here would pull `@supabase/supabase-js` into the
 * bundle of every page that renders the app shell — roughly 70KB of JavaScript
 * on a low-end Android phone, to clear a cookie the server can clear for free.
 */
export function SignOutButton({ label = 'Sign out' }: { label?: string }) {
  return (
    <form method="post" action="/auth/signout">
      <SignOutSubmit label={label} />
    </form>
  );
}

function SignOutSubmit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="outline"
      size="lg"
      block
      icon="logout"
      loading={pending}
    >
      {pending ? 'Signing out…' : label}
    </Button>
  );
}
