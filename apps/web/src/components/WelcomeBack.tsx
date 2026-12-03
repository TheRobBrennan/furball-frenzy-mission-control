"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import LunarRover from "@/components/fleet/LunarRover";
import { captureNews } from "@/lib/analytics";
import { markNewsSeen, markWelcomeDismissed, readSeenNews, readWelcomeDismissed, releases, unseenReleases, type Release } from "@/lib/releases";

/** A friendly, inline catch-up on the cover page for returning visitors. */
export default function WelcomeBack() {
  const [changes, setChanges] = useState<Release[]>([]);
  const shown = useRef(false);

  useEffect(() => {
    const currentRelease = releases[0]?.id;
    if (readWelcomeDismissed() === currentRelease) return;
    const seen = readSeenNews();
    const unseen = seen ? unseenReleases(seen) : [];
    // Read browser storage once after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChanges(unseen.length ? unseen : releases);
    if (!shown.current) {
      captureNews("welcome_back_shown");
      shown.current = true;
    }
  }, []);

  if (!changes.length) return null;

  const dismiss = (event: "welcome_back_opened" | "welcome_back_dismissed") => {
    captureNews(event);
    markNewsSeen(releases[0]?.id);
    markWelcomeDismissed(releases[0]?.id);
    setChanges([]);
  };

  return (
    <aside aria-label="Welcome back" className="mx-auto mt-4 flex w-[calc(100%-2rem)] max-w-6xl flex-col gap-3 rounded-2xl border border-amber/60 bg-space/95 p-4 text-white shadow-lg shadow-black/25 sm:mt-6 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <LunarRover
        className="mx-auto h-24 w-16 shrink-0 sm:mx-0 sm:h-28 sm:w-[4.5rem]"
        viewBox="40 0 920 1650"
        ariaLabel="The Polish elephants riding their lunar rover"
      />
      <div className="min-w-0 flex-1">
        <p className="font-bold">Cześć, friend! New since your last visit:</p>
        <ul className="mt-2 space-y-2 text-left text-sm">
          {changes.slice(0, 3).map((change) => (
            <li key={change.id}>
              <span className="font-bold">{change.title}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-white/75">{change.detail}</span>
            </li>
          ))}
          {changes.length > 3 && <li className="text-xs text-white/65">and {changes.length - 3} more</li>}
        </ul>
        <p className="mt-2 font-mono text-xs text-amber">Love, the Polish elephants 🐘🐘</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 sm:flex-col">
        <Link href="/whats-new" onClick={() => dismiss("welcome_back_opened")} className="inline-flex min-h-11 items-center rounded-full bg-amber px-4 text-sm font-bold text-space">
          See what&apos;s new
        </Link>
        <button type="button" onClick={() => dismiss("welcome_back_dismissed")} className="min-h-11 rounded-full px-4 text-sm underline underline-offset-4">
          Later
        </button>
      </div>
    </aside>
  );
}
