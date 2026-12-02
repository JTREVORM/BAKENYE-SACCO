import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginScene } from '@/app/(auth)/login/LoginScene';
import { getSessionUser } from '@/lib/auth';
import { landingPath } from '@/lib/rbac';
import { getRules } from '@/lib/settings';
import { FirstPasswordForm } from './FirstPasswordForm';

export const metadata: Metadata = { title: 'Choose your password' };

/**
 * Choose your password - the first thing anyone sees after signing in with a
 * temporary password.
 *
 * Every protected page sends an account on a temporary password here, and the
 * database gives such an account nothing until it is changed, so there is no
 * way past this screen but to choose a password.
 */
export default async function ChangePasswordPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (!user.mustChangePassword) redirect(landingPath(user));

  const rules = await getRules();
  const min = Math.max(8, Math.round(rules.passwordMinLength));
  const first = user.fullName.trim().split(/\s+/)[0];

  return (
    // The same signed-out presentation as sign-in. This page used `AuthShell`,
    // a second split-screen with its own navy panel and 21 more raw hexes, so
    // the two screens a member sees before they are signed in looked like two
    // different products. `LoginScene` supplies the card, the heading and the
    // security note; this page supplies its own body.
    <LoginScene
      heading="Choose your password"
      introduction={`Welcome, ${first}. You signed in with a temporary password from the SACCO. Choose your own now — nobody at the SACCO will know it.`}
    >
      <div>
        <p className="text-body-md text-on-surface-variant">
          {user.memberNo ? (
            <>
              From now on, sign in with <span className="font-mono">{user.memberNo}</span> or your phone
              number, and this new password.
            </>
          ) : (
            'From now on, sign in with your phone number or email and this new password.'
          )}
        </p>

        <FirstPasswordForm minLength={min} />

        <form method="post" action="/auth/signout" className="mt-4 text-center">
          <button
            type="submit"
            className="text-on-surface-variant min-h-touch-target-min text-button-text hover:text-primary"
          >
            Not you? Sign out
          </button>
        </form>
      </div>
    </LoginScene>
  );
}
