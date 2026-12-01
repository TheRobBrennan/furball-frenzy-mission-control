// What is new, for visitors. releases.json is the only list: add an entry at the top in the same pull request
// as the change it describes. The id never changes.
import list from "./releases.json";

export type Release = { id: string; date: string; title: string; detail: string };

export const releases: Release[] = list;
const seenKey = "furball-news-seen";

/** What the server lists that this build has never heard of: the changes a refresh would bring. */
export function newReleases(server: unknown, known: Release[] = releases): Release[] {
  if (!Array.isArray(server)) return [];
  const ids = new Set(known.map((release) => release.id));
  return (server as Release[]).filter((release) => typeof release?.id === "string" && typeof release.title === "string" && !ids.has(release.id));
}

/** What was added since the newest entry this browser was told about. */
export function unseenReleases(seen: string, all: Release[] = releases): Release[] {
  const at = all.findIndex((release) => release.id === seen);
  return at >= 0 ? all.slice(0, at) : all.filter((release) => release.date > seen.slice(0, 10));
}

// Only which news was last seen is remembered, in this browser, never sent anywhere.
export function readSeenNews(): string | null {
  try {
    return window.localStorage.getItem(seenKey);
  } catch {
    return null;
  }
}

export function markNewsSeen(id: string | undefined = releases[0]?.id) {
  try {
    if (id) window.localStorage.setItem(seenKey, id);
  } catch {
    // Storage can be blocked, there is then nothing to greet with.
  }
}

const LAST_VISIT_KEY = "furball-last-visit";
const DAY_MS = 24 * 60 * 60 * 1000;

/** Whether this browser was last here a day or more ago, as in Hockey Analytics. Records this visit. */
export function startsNewVisit(now: number = Date.now()): boolean {
  try {
    const before = Number(window.localStorage.getItem(LAST_VISIT_KEY));
    window.localStorage.setItem(LAST_VISIT_KEY, String(now));
    return before > 0 && now - before >= DAY_MS;
  } catch {
    return false;
  }
}
