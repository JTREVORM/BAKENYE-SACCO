/**
 * Auth screens render without the app shell: no sidebar, no bottom bar,
 * nothing that implies a session the visitor does not yet have.
 *
 * The navy used to be here, so the band behind the old split-screen's brand
 * panel was the brand colour even while the page streamed in. There is no
 * split screen any more: `LoginScene` carries its own navy header band and
 * sits on the application's own background, so a raw `#0a2660` on the layout
 * would now show as navy behind a light page.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="bg-background min-h-[100dvh]">{children}</div>;
}
