"use client";

import Link from "next/link";

const link = "inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber";

/**
 * The privacy and terms links, shown inline in the shared site footer.
 */
export default function LegalLinks({ inline = false }: { inline?: boolean }) {
  const links = (
    <>
      <Link href="/privacy" className={link}>
        Privacy policy
      </Link>
      <span aria-hidden="true" className={inline ? "hidden" : "mx-2 text-white/30"}>
        &middot;
      </span>
      <Link href="/terms" className={link}>
        Terms of use
      </Link>
      <span aria-hidden="true" className={inline ? "hidden" : "mx-2 text-white/30"}>
        &middot;
      </span>
      <Link href="/whats-new" className={link}>
        What&apos;s new
      </Link>
    </>
  );
  if (inline) return <nav aria-label="Legal" className="flex shrink-0 flex-wrap items-center gap-x-4 text-white/75">{links}</nav>;
  return (
    <footer className="mx-auto w-full max-w-5xl px-6 pb-10 pt-6 text-center font-mono text-xs text-white/50">
      <nav aria-label="Legal">{links}</nav>
    </footer>
  );
}
