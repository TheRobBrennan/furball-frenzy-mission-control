import type { Metadata } from "next";
import Link from "next/link";
import MarkNewsSeen from "@/components/MarkNewsSeen";
import { releases } from "@/lib/releases";

export const metadata: Metadata = { title: "What's new | Furball Frenzy: Mission Control" };

export default function WhatsNewPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
      <MarkNewsSeen />
      <Link
        href="/"
        className="inline-flex min-h-11 w-fit items-center rounded-full border border-white/30 px-4 font-bold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber"
      >
        &larr; Back to Mission Control
      </Link>
      <header className="mt-8 border-b border-white/15 pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">Mission Control dispatches</p>
        <h1 className="mt-2 text-4xl font-black text-white sm:text-5xl">What&apos;s new</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/75">
          New missions, crew news, and improvements from the Polish elephants and their furball crew.
        </p>
      </header>
      {releases.length ? (
        <ol className="mt-6 space-y-4">
          {releases.map((release) => (
            <li key={release.id} className="rounded-2xl border border-white/15 bg-white/5 p-5 sm:p-6">
              <time dateTime={release.date} className="font-mono text-xs uppercase tracking-[0.15em] text-amber">
                {release.date}
              </time>
              <h2 className="mt-2 text-xl font-black text-white sm:text-2xl">{release.title}</h2>
              <p className="mt-2 leading-relaxed text-white/80">{release.detail}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-6 rounded-2xl border border-white/15 bg-white/5 p-5 text-white/80">No release notes yet. Check back after the next mission update.</p>
      )}
      <Link
        href="/"
        className="mt-8 inline-flex min-h-12 w-fit items-center justify-center rounded-full bg-amber px-6 font-bold text-space transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Return to Mission Control
      </Link>
    </main>
  );
}
