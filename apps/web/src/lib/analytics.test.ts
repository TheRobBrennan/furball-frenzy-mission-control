import { afterEach, describe, expect, it, vi } from "vitest";
import { capturePageview, missionFunnel, paradeFunnel, setAnalyticsEnabled } from "./analytics";

afterEach(() => {
  setAnalyticsEnabled(true);
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("page-view capture", () => {
  function setup(hostname = "furball-frenzy.sploosh.ai", token = "test-token", doNotTrack = "0") {
    vi.stubEnv("NEXT_PUBLIC_FURBALL_POSTHOG_TOKEN", token);
    vi.stubGlobal("window", { ...window, location: { hostname }, localStorage: window.localStorage, dispatchEvent: window.dispatchEvent.bind(window) });
    vi.stubGlobal("navigator", { doNotTrack });
    const send = vi.fn().mockResolvedValue(new Response());
    vi.stubGlobal("fetch", send);
    return send;
  }

  it("sends only an anonymous route view by default", () => {
    const send = setup();
    capturePageview("/missions/lunar-south-pole");
    expect(send).toHaveBeenCalledOnce();
    const [endpoint, request] = send.mock.calls[0];
    expect(endpoint).toBe("https://us.i.posthog.com/i/v0/e/");
    expect(request).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer" });
    expect(JSON.parse(request.body)).toEqual({
      api_key: "test-token",
      event: "$pageview",
      distinct_id: expect.any(String),
      properties: { $pathname: "/missions/lunar-south-pole", $current_url: "https://furball-frenzy.sploosh.ai/missions/lunar-south-pole", $host: "furball-frenzy.sploosh.ai", $process_person_profile: false },
    });
  });

  it("gives mission events a URL without anything from the address bar", () => {
    const send = setup();
    Object.assign(window.location, { search: "?email=private", hash: "#secret" });
    missionFunnel("manual")({ event: "mission_builder_viewed" });
    expect(JSON.parse(send.mock.calls[0][1].body).properties.$current_url).toBe("https://furball-frenzy.sploosh.ai/missions/lunar-south-pole");
  });

  it("names a scene by its title in place of a URL", () => {
    const send = setup();
    missionFunnel("manual")({ event: "mission_scene_viewed", attempt: 1, scene: "mission_control", title: "Mission Control", position: 1, total: 9 });
    const { properties } = JSON.parse(send.mock.calls[0][1].body);
    expect(properties.$screen_name).toBe("Mission Control");
    expect(properties).not.toHaveProperty("$current_url");
    expect(properties).not.toHaveProperty("title");
  });

  it("creates funnel IDs when randomUUID is unavailable", () => {
    vi.stubGlobal("crypto", {
      getRandomValues: (bytes: Uint8Array) => {
        bytes.fill(1);
        return bytes;
      },
    });
    const send = setup();
    missionFunnel("manual")({ event: "mission_builder_viewed" });
    const { properties } = JSON.parse(send.mock.calls[0][1].body);
    expect(properties.builder_id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("stops sending immediately on opt-out and resumes on opt-in", () => {
    const send = setup();
    setAnalyticsEnabled(false);
    capturePageview("/");
    expect(send).not.toHaveBeenCalled();
    setAnalyticsEnabled(true);
    capturePageview("/");
    expect(send).toHaveBeenCalledOnce();
  });

  const link = { previous_attempt: 0, previous_debrief_seen: false, via: "first" } as const;

  it("keeps manual and judges funnels separate and emits each attempt stage once", () => {
    const send = setup();
    const manual = missionFunnel("manual");
    const judges = missionFunnel("judges");
    manual({ event: "mission_builder_viewed" });
    manual({ event: "mission_builder_viewed" });
    manual({ event: "mission_launch_started", attempt: 1, ...link });
    manual({ event: "mission_launch_started", attempt: 1, ...link });
    manual({ event: "mission_launch_started", attempt: 2, ...link });
    judges({ event: "mission_builder_viewed" });

    const payloads = send.mock.calls.map(([, request]) => JSON.parse(request.body));
    expect(payloads.map((row) => row.event)).toEqual([
      "mission_builder_viewed", "mission_launch_started", "mission_launch_started", "mission_builder_viewed",
    ]);
    expect(payloads[1].properties).toMatchObject({ mode: "manual", attempt: 1, builder_id: payloads[0].properties.builder_id });
    expect(payloads[2].properties).toMatchObject({ mode: "manual", attempt: 2, builder_id: payloads[0].properties.builder_id });
    expect(payloads[3].properties.mode).toBe("judges");
    expect(payloads[3].properties.builder_id).not.toBe(payloads[0].properties.builder_id);
  });

  it("sends each scene once per attempt, and again on a retry", () => {
    const send = setup();
    const track = missionFunnel("manual");
    const view = (attempt: number, scene: string) => track({ event: "mission_scene_viewed", attempt, scene, title: "A scene", position: 1, total: 8 });
    view(1, "mission_control");
    view(1, "mission_control");
    view(1, "liftoff");
    view(2, "mission_control");
    expect(send.mock.calls.map(([, request]) => JSON.parse(request.body).properties.scene)).toEqual(["mission_control", "liftoff", "mission_control"]);
  });

  it("sends every edit, even one that repeats an earlier one", () => {
    const send = setup();
    const track = missionFunnel("manual");
    const edit = { event: "mission_part_changed", category: "launcher", action: "add", from: "", to: "small", restores_launch: false } as const;
    track(edit);
    track(edit);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("honors a mid-mission opt-out without replaying any skipped events", () => {
    const send = setup();
    const track = missionFunnel("manual");
    track({ event: "mission_builder_viewed" });
    setAnalyticsEnabled(false);
    track({ event: "mission_design_started" });
    track({ event: "mission_launch_started", attempt: 1, ...link });
    expect(send).toHaveBeenCalledOnce();

    setAnalyticsEnabled(true);
    track({ event: "mission_design_started" });
    track({ event: "mission_launch_started", attempt: 2, ...link });
    expect(send).toHaveBeenCalledTimes(2);
    const [, request] = send.mock.calls[1];
    expect(JSON.parse(request.body).properties.attempt).toBe(2);
  });

  it("counts each parade scene once per showing, and again after a replay", () => {
    const send = setup();
    const track = paradeFunnel();
    const scene = { event: "parade_scene_viewed", scene: "moon-float", title: "Moon", position: 10, total: 10 } as const;
    track(scene);
    track(scene);
    track({ event: "parade_replayed" });
    track(scene);
    const payloads = send.mock.calls.map(([, request]) => JSON.parse(request.body));
    expect(payloads.map((p) => p.event)).toEqual(["parade_scene_viewed", "parade_replayed", "parade_scene_viewed"]);
    expect(payloads[2].properties).toMatchObject({ showing: 2, show_id: payloads[0].properties.show_id, $pathname: "/missions/parade/thanksgiving-2026" });
  });

  it.each([
    ["preview.example.com", "test-token", "0", "/"],
    ["furball-frenzy.sploosh.ai", "", "0", "/"],
    ["furball-frenzy.sploosh.ai", "test-token", "1", "/"],
    ["furball-frenzy.sploosh.ai", "test-token", "0", "/missions/lunar-south-pole?email=private"],
  ])("fails closed outside configured analytics routes", (host, token, dnt, route) => {
    const send = setup(host, token, dnt);
    capturePageview(route);
    expect(send).not.toHaveBeenCalled();
  });
});
