import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/version/route";
import { newReleases, releases, unseenReleases } from "./releases";

vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), connection: async () => {} }));

const next = { id: "2099-01-01-next", date: "2099-01-01", title: "Something newer", detail: "x" };

describe("releases", () => {
  it("knows what a tab or a returning visitor is missing", () => {
    expect(newReleases([next, ...releases])).toEqual([next]);
    expect(newReleases("nonsense")).toEqual([]);
    expect(unseenReleases(releases[1].id)).toEqual([releases[0]]);
    expect(unseenReleases(releases[0].id)).toEqual([]);
  });

  it("keeps ids unique and the newest first", () => {
    expect(new Set(releases.map((r) => r.id)).size).toBe(releases.length);
    expect(releases.map((r) => r.date)).toEqual(releases.map((r) => r.date).toSorted().reverse());
  });

  it("is served with the version, never cached", async () => {
    const response = await GET();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect((await response.json()).releases).toEqual(releases);
  });
});
