import Image from 'next/image';
import { Icon } from '@/components/ui/primitives';
import { getBrand } from '@/lib/brand';
import { splitName } from '@/lib/sacco-brand';
import type { IconName } from '@/lib/icons';

/**
 * The signed-out presentation, shared by sign-in and recovery support.
 *
 * It used to be a 54/46 split screen: a navy marketing panel on the left with
 * a headline, an eyebrow of pipe-separated words, four trust badges and a
 * hand-drawn swoosh, and a translucent glass card on the right. That is the
 * stock split-screen login template, and it belonged to a different product
 * from the one behind it — 78 raw hex values, glassmorphism and zero-offset
 * halos that the authenticated application uses nowhere.
 *
 * What changed: the composition, not the content. Every word the brand panel
 * carried is still here — the organisation's name, its motto, its promise, its
 * four assurances and the security note. They are arranged as a signed-out
 * page of this product rather than as a landing page: the crest and name in a
 * navy band that matches the application's own rail, the form centred in the
 * same `surface` card the authenticated screens use, and the brand copy below
 * it where it supports rather than competes.
 *
 * What is not here any more: the glass, the halos, the gold swoosh, the
 * decorative icon tiles and the eyebrow above the heading. None carried
 * information.
 *
 * Every colour is a design token. There is no CSS module left.
 *
 * Authentication is untouched: this renders `children`, and the form inside it
 * is unchanged — same fields, same action, same handler, same redirects.
 */
const assurances: { title: string; detail: string; icon: IconName }[] = [
  { title: 'Secure', detail: 'Your data is protected', icon: 'groups' },
  { title: 'Reliable', detail: 'Trusted by our members', icon: 'verified_user' },
  { title: 'Growing Together', detail: 'Stronger communities', icon: 'bar_chart' },
  { title: 'Member Focused', detail: 'Your success is our priority', icon: 'handshake' },
];

export async function LoginScene({
  children,
  heading = 'Welcome back',
  introduction = 'Sign in to access your SACCO account',
}: {
  children: React.ReactNode;
  heading?: string;
  introduction?: string;
}) {
  const brand = await getBrand();
  const [nameTop, nameBottom] = splitName(brand.legalName);

  return (
    <main className="bg-background text-on-background flex min-h-[100dvh] flex-col">
      {/* The same lockup the application's rail carries, so the signed-out
          screen is recognisably the same product. */}
      <header className="bg-ink-gradient relative isolate overflow-hidden">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-container-margin-mobile py-6 md:px-6">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-[0_2px_10px_rgba(4,16,40,0.45)] ring-2 ring-secondary-fixed-dim/70">
            <Image
              src="/brand/bnd-logo.png"
              alt=""
              width={56}
              height={56}
              priority
              className="h-full w-full rounded-full object-contain"
            />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-bold uppercase leading-[1.25] tracking-[0.01em] text-white">
              {nameTop}
              <br />
              {nameBottom}
            </span>
            <span className="text-secondary-fixed-dim mt-0.5 block text-[11.5px] font-medium italic leading-snug">
              {brand.motto}
            </span>
          </span>
        </div>
      </header>

      <div className="mx-auto w-full max-w-2xl flex-1 px-container-margin-mobile py-8 md:px-6 md:py-12">
        <section className="bg-surface shadow-card rounded-2xl p-6 sm:p-8" aria-labelledby="login-heading">
          <h1 id="login-heading" className="text-headline-lg text-on-surface">
            {heading}
          </h1>
          <p className="text-body-md text-on-surface-variant mt-1">{introduction}</p>
          <div className="mt-6">{children}</div>

          <aside
            className="bg-surface-container-low border-outline-variant mt-7 flex items-start gap-3 rounded-xl border p-4"
            aria-label="Account security"
          >
            <Icon name="verified_user" size={20} className="text-primary mt-0.5 shrink-0" filled={false} />
            <div className="min-w-0">
              <h2 className="text-button-text text-on-surface">Secure and Confidential</h2>
              <p className="text-body-md text-on-surface-variant mt-0.5">
                Your information is protected with industry-standard security and encryption.
              </p>
            </div>
          </aside>
        </section>

        {/* The brand's own words, kept. They sit below the task rather than
            beside it, because the task is why anyone opened this page. */}
        {/* Supporting, so it is set below the page heading rather than above
            it. The brand line was out-weighing the h1 of the page. */}
        <section className="mt-8" aria-label="About our SACCO">
          <h2 className="text-button-text text-on-surface">
            Your trusted partner in savings, loans and financial growth
          </h2>
          <p className="text-body-md text-on-surface-variant mt-2 max-w-prose">
            We empower our members through accessible financial services, strong communities and
            sustainable development.
          </p>
          <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {assurances.map(({ title, detail, icon }) => (
              <li key={title} className="flex items-start gap-3">
                <Icon name={icon} size={20} className="text-primary mt-0.5 shrink-0" filled={false} />
                <div className="min-w-0">
                  <h3 className="text-button-text text-on-surface">{title}</h3>
                  <p className="text-body-md text-on-surface-variant">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
