import Link from 'next/link';
import { LoginScene } from '@/app/(auth)/login/LoginScene';
import { Icon } from '@/components/ui/primitives';
import { RECOVERY_SUSPENDED_MESSAGE } from '@/lib/recovery';

/** The same support destination for direct visits and legacy recovery links. */
export function RecoverySupport() {
  const [notice, assistance] = RECOVERY_SUSPENDED_MESSAGE.split(/(?<=\.)\s+/, 2);
  return (
    <LoginScene heading="Password Recovery" introduction="Account access support">
      {/* Tokens throughout, and no gold bar across the top: a 4px straight edge
          meeting a 28px corner has its ends clipped by the curve, and the
          colour it was drawn in (#bf9644) matched no token in the system. The
          card's own ring and shadow close the shape without it. */}
      {/* Not a card. `LoginScene` already renders the surface this sits on, and
          a card inside a card is two boxes deep for one piece of content. */}
      <div>
        <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-background text-on-surface">
          <Icon name="lock" size={28} />
        </span>
        <p className="text-body-lg text-on-surface mt-5 font-semibold leading-relaxed">{notice}</p>
        <div className="text-body-lg text-on-surface-variant mt-4 space-y-4 font-normal leading-relaxed">
          <p>For your account&apos;s security, online password recovery is currently unavailable.</p>
          <p>If you have forgotten your password, {assistance.charAt(0).toLowerCase() + assistance.slice(1)}</p>
          <p>Our authorized staff will help you securely regain access to your account.</p>
        </div>
        <Link href="/login" className="bg-ink hover:bg-ink-soft focus-visible:outline-ink mt-7 flex min-h-touch-target-primary items-center justify-center gap-2 rounded-full px-4 py-3 font-semibold text-white transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
          <Icon name="arrow_back" size={20} />Back to Sign In
        </Link>
      </div>
    </LoginScene>
  );
}
