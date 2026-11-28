// New home-page section built from the Skiper UI "skiper40" animated-link primitives.
// We import only the link components (not the full-height scroll demo `Skiper40`),
// so the section sits inside the normal page flow and does not change the layout.

import { Link002 } from "@/components/ui/skiper-ui/skiper40";

// Shared typography for the large links. Responsive sizes keep phones readable.
// Vertical padding gives a comfortable touch target (about 44px+ tall on phones).
const linkClass =
  "py-2 text-2xl font-semibold tracking-tight sm:text-3xl md:text-5xl " +
  // Reduced motion: disable the underline transition (the state still changes, just instantly).
  "motion-reduce:transition-none motion-reduce:before:transition-none";

export default function ContactLinks() {
  return (
    // id="contact" makes the existing nav and hero "Start a project" links work.
    <section id="contact" className="px-6 pb-24 max-w-5xl mx-auto">
      <p className="text-sm uppercase tracking-widest text-neutral-500">Contact</p>
      <h2 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
        Tell us what you are building.
      </h2>

      {/* Stack on mobile, wrap on wider screens. */}
      <nav aria-label="Contact shortcuts" className="mt-8 flex flex-col items-start gap-2 sm:gap-4">
        <Link002 href="#work" className={linkClass}>
          See our work
        </Link002>
        <Link002 href="#" className={linkClass}>
          Back to top
        </Link002>
      </nav>

      {/* Attribution: the free Skiper UI version requires credit (see the license in skiper40.tsx). */}
      <p className="mt-12 text-xs text-neutral-500">
        Animated links adapted from{" "}
        <a
          href="https://skiper-ui.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          Skiper UI
        </a>{" "}
        (skiper40, free version).
      </p>
    </section>
  );
}
