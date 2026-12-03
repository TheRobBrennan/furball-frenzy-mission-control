// What is new, for visitors. releases.json is the only list: add an entry at the top in the same pull request
// as the change it describes. The id never changes.
import list from "./releases.json";

export type Release = { id: string; date: string; title: string; detail: string };

export const releases: Release[] = list;
const SEEN_KEY = "furball-news-seen";
const WELCOME_DISMISSED_KEY = "furball-welcome-dismissed";

/** Releases published after the newest release this browser has seen. */
export function unseenReleases(seen: string, all: Release[] = releases): Release[] {
  const index = all.findIndex((release) => release.id === seen);
  return index >= 0 ? all.slice(0, index) : all.filter((release) => release.date > seen.slice(0, 10));
}

export function readSeenNews(): string | null {
  try {
    return window.localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

/** Store only the release ID in this browser; it is never sent to the app server. */
export function markNewsSeen(id: string | undefined = releases[0]?.id) {
  try {
    if (id) window.localStorage.setItem(SEEN_KEY, id);
  } catch {
    // Storage can be blocked; the notice may appear again.
  }
}

/** Whether this release's home-page welcome was explicitly dismissed or opened. */
export function readWelcomeDismissed(): string | null {
  try {
    return window.localStorage.getItem(WELCOME_DISMISSED_KEY);
  } catch {
    return null;
  }
}

export function markWelcomeDismissed(id: string | undefined = releases[0]?.id) {
  try {
    if (id) window.localStorage.setItem(WELCOME_DISMISSED_KEY, id);
  } catch {
    // Storage is blocked, so the welcome may appear again on the next visit.
  }
}

/** What the server lists that this build has never heard of: the changes a refresh would bring. */
export function newReleases(server: unknown, known: Release[] = releases): Release[] {
  if (!Array.isArray(server)) return [];
  const ids = new Set(known.map((release) => release.id));
  return (server as Release[]).filter((release) => typeof release?.id === "string" && typeof release.title === "string" && !ids.has(release.id));
}
