"use client";

import { useCallback, useEffect, useState } from "react";
import LunarRover from "@/components/fleet/LunarRover";
import { captureNews } from "@/lib/analytics";
import { markNewsSeen, newReleases, readSeenNews, releases, unseenReleases, type Release } from "@/lib/releases";
import { getVersionInfo } from "@/lib/version";

const CHECK_EVERY_MS = 10 * 60 * 1000;
const SHOWN = 3;
const primary = "inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-amber px-4 text-sm font-bold text-space";
const secondary = "inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 text-sm font-medium";

function Card({ children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      {...props}
      className="fixed inset-x-3 bottom-20 z-40 mx-auto max-h-[calc(100dvh-6rem)] max-w-md overflow-y-auto rounded-2xl border border-white/20 bg-space p-4 text-center text-white shadow-2xl shadow-black/60"
    >
      {children}
    </div>
  );
}

function Changes({ changes }: { changes: Release[] }) {
  if (!changes.length) return null;
  return (
    <ul className="mt-2 space-y-2 text-left text-sm">
      {changes.slice(0, SHOWN).map((change) => (
        <li key={change.id}>
          <span className="font-bold">{change.title}</span>
          <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-white/75">{change.detail}</span>
        </li>
      ))}
      {changes.length > SHOWN && <li className="text-xs text-white/65">and {changes.length - SHOWN} more</li>}
    </ul>
  );
}

/**
 * Tells an open tab that a newer version has been deployed, and what is in it. It never reloads on its own.
 */
export default function SiteNews({ reload = () => window.location.reload() }: { reload?: () => void }) {
  const current = getVersionInfo().version;
  const [latest, setLatest] = useState<string | null>(null);
  const [changes, setChanges] = useState<Release[]>([]);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [missed, setMissed] = useState<Release[]>([]);

  useEffect(() => {
    const seen = readSeenNews();
    if (!seen) {
      markNewsSeen();
      return;
    }
    const unseen = unseenReleases(seen);
    // This is a one-time read from browser storage after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (unseen.length) setMissed(unseen);
  }, []);

  const check = useCallback(async () => {
    if (document.visibilityState !== "visible" || !navigator.onLine) return;
    try {
      const response = await fetch("/api/version", { cache: "no-store" });
      if (!response.ok) return;
      const body = await response.json();
      if (typeof body.version === "string") {
        setChanges(newReleases(body.releases));
        setLatest(body.version);
      }
    } catch {
      // Offline or mid-deploy: ask again later.
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [check]);

  const update = latest !== null && latest !== current && latest !== dismissed;

  useEffect(() => {
    if (update) captureNews("update_notice_shown");
  }, [update, latest]);

  if (!update) {
    if (!missed.length) return null;
    const closeWelcome = () => {
      markNewsSeen(releases[0]?.id);
      setMissed([]);
    };
    return (
      <Card role="status" aria-label="Welcome back">
        <div className="mb-2 flex items-center justify-center gap-2 text-left">
          <LunarRover
            className="h-24 w-14 shrink-0"
            viewBox="40 0 920 1650"
            ariaLabel="The Polish elephants riding their lunar rover"
          />
          <p className="font-bold">Cześć, friend! We’ve been busy since your last visit:</p>
        </div>
        <Changes changes={missed} />
        <p className="mt-2 text-xs text-white/65">Love, the Polish elephants 🐘🐘</p>
        <div className="mt-3 flex items-center justify-center gap-2">
          <a href="/whats-new" onClick={closeWelcome} className={primary}>See what&apos;s new</a>
          <button type="button" className={secondary} onClick={closeWelcome}>Later</button>
        </div>
      </Card>
    );
  }

  return (
    <Card role="status">
      <p className="font-bold">A new version is available</p>
      <p className="font-mono text-xs text-white/65">
        You have v{current}, the latest is v{latest}
      </p>
      <Changes changes={changes} />
      <div className="mt-3 flex items-center justify-center gap-2">
        <button
          type="button"
          className={primary}
          onClick={() => {
            captureNews("update_notice_refreshed");
            if (changes.length) markNewsSeen(changes[0].id);
            reload();
          }}
        >
          Refresh
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            captureNews("update_notice_dismissed");
            setDismissed(latest);
          }}
        >
          Later
        </button>
        {changes.length > 0 && (
          // A full page load on purpose: it brings the new version along with the news.
          <a href="/whats-new" className="inline-flex min-h-11 items-center whitespace-nowrap px-1 text-sm underline" onClick={() => captureNews("update_notice_opened")}>
            What&apos;s new
          </a>
        )}
      </div>
    </Card>
  );
}
