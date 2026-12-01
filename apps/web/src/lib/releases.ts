// What is new, for visitors. releases.json is the only list: add an entry at the top in the same pull request
// as the change it describes. The id never changes.
import list from "./releases.json";

export type Release = { id: string; date: string; title: string; detail: string };

export const releases: Release[] = list;

/** What the server lists that this build has never heard of: the changes a refresh would bring. */
export function newReleases(server: unknown, known: Release[] = releases): Release[] {
  if (!Array.isArray(server)) return [];
  const ids = new Set(known.map((release) => release.id));
  return (server as Release[]).filter((release) => typeof release?.id === "string" && typeof release.title === "string" && !ids.has(release.id));
}
