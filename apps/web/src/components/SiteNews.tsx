"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { captureNews } from "@/lib/analytics";
import { markNewsSeen, newReleases, readSeenNews, releases, startsNewVisit, unseenReleases, type Release } from "@/lib/releases";
import { getVersionInfo } from "@/lib/version";

const CHECK_EVERY_MS = 10 * 60 * 1000;
const SHOWN = 3;
const primary = "inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-amber px-4 text-sm font-bold text-space";
const secondary = "inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 text-sm font-medium";

function Card({ children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      {...props}
      className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-md rounded-2xl border border-white/20 bg-space p-4 text-center text-white shadow-2xl shadow-black/60"
    >
      {children}
    </div>
  );
}

function Changes({ changes }: { changes: Release[] }) {
  if (!changes.length) return null;
  return (
    <ul className="mt-1 text-sm">
      {changes.slice(0, SHOWN).map((change) => (
        <li key={change.id}>&bull; {change.title}</li>
      ))}
      {changes.length > SHOWN && <li>and {changes.length - SHOWN} more</li>}
    </ul>
  );
}

/**
 * One card for news. An open tab is told when a newer version has been deployed, and never reloads on its own.
 * A visitor who was here before is told what was added since.
 */
export default function SiteNews({ reload = () => window.location.reload() }: { reload?: () => void }) {
  const current = getVersionInfo().version;
  const [latest, setLatest] = useState<string | null>(null);
  const [changes, setChanges] = useState<Release[]>([]);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [missed, setMissed] = useState<Release[]>([]);

  useEffect(() => {
    const seen = readSeenNews();
    const returning = startsNewVisit();
    // A first visit has nothing to catch up on
    if (!seen) return markNewsSeen();
    const unseen = unseenReleases(seen);
    if (!returning || !unseen.length) return;
    // Browser storage can only be read after the first render
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMissed(unseen);
    captureNews("welcome_back_shown");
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

  if (update) {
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
              // Told here, so the next visit does not repeat it.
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

  if (!missed.length) return null;

  const close = (event: "welcome_back_opened" | "welcome_back_dismissed") => {
    captureNews(event);
    markNewsSeen(releases[0]?.id);
    setMissed([]);
  };

  return (
    <aside aria-label="Welcome back" className="flex flex-wrap items-center justify-between gap-2 bg-[#236CDB] px-4 py-2 text-white">
      <div className="w-full sm:w-auto sm:flex-1">
        <p className="text-sm font-semibold">Welcome back! New since your last visit:</p>
        <Changes changes={missed} />
      </div>
      <div className="flex gap-2">
        <Link href="/whats-new" onClick={() => close("welcome_back_opened")} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-md bg-white px-3 text-sm font-bold text-slate-900">
          See what&apos;s new
        </Link>
        <button type="button" onClick={() => close("welcome_back_dismissed")} className="min-h-11 rounded-md px-3 text-sm underline">
          Later
        </button>
      </div>
    </aside>
  );
}
