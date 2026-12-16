import { describe, expect, it } from "vitest";
import { isTracked, isVisitorId, niceAxis, parseTrafficStats, trackPath, trafficImageName, trafficRangeLabel } from "./traffic";

describe("trackPath / isTracked", () => {
  it("normalises paths", () => {
    expect(trackPath("/theme/")).toBe("/theme");
    expect(trackPath("/")).toBe("/");
    expect(trackPath("/news/?x=1#news-1")).toBe("/news");
    expect(trackPath(null)).toBe("/");
    expect(trackPath("/" + "a".repeat(300)).length).toBe(200);
  });
  it("skips editor and print pages", () => {
    expect(isTracked("/")).toBe(true);
    expect(isTracked("/judge")).toBe(true);
    expect(isTracked("/editor")).toBe(false);
    expect(isTracked("/editor/news")).toBe(false);
    expect(isTracked("/print/qr")).toBe(false);
    expect(isTracked("/editorial")).toBe(true);
  });
});

describe("isVisitorId", () => {
  it("accepts v4 uuids only", () => {
    expect(isVisitorId("11111111-1111-4111-8111-111111111111")).toBe(true);
    expect(isVisitorId("not-a-uuid")).toBe(false);
    expect(isVisitorId(null)).toBe(false);
  });
});

describe("parseTrafficStats", () => {
  it("reads the RPC reply", () => {
    const s = parseTrafficStats({
      today: "2026-12-02",
      days: [
        { day: "2026-12-02", visitors: 2, views: 3 },
        { day: "2026-12-01", visitors: 0, views: 0 },
      ],
      totals: { today: { visitors: 2, views: 3 }, d7: { visitors: 2, views: 3 }, d30: { visitors: 5, views: 9 } },
    });
    expect(s?.days.map((d) => d.day)).toEqual(["2026-12-01", "2026-12-02"]);
    expect(s?.totals.d30).toEqual({ visitors: 5, views: 9 });
  });
  it("returns null for no access", () => {
    expect(parseTrafficStats(null)).toBeNull();
    expect(parseTrafficStats({})).toBeNull();
  });
  it("treats missing totals as zero", () => {
    expect(parseTrafficStats({ today: "2026-12-02", days: [] })?.totals.today).toEqual({ visitors: 0, views: 0 });
  });
});

describe("niceAxis", () => {
  it("rounds the top up to a clean step", () => {
    expect(niceAxis(0)).toEqual({ top: 4, ticks: [0, 2, 4] });
    expect(niceAxis(3).top).toBeGreaterThanOrEqual(3);
    expect(niceAxis(37)).toEqual({ top: 40, ticks: [0, 10, 20, 30, 40] });
    expect(niceAxis(120).ticks.at(-1)).toBe(150);
  });
});

describe("share image helpers", () => {
  const stats = (days: string[]) =>
    parseTrafficStats({ today: days[days.length - 1], days: days.map((day) => ({ day, visitors: 1, views: 1 })) })!;
  it("names the file after the first and last day", () => {
    expect(trafficImageName(stats(["2026-12-01", "2026-12-02"]))).toBe("black-amethyst-traffic-2026-12-01-to-2026-12-02.png");
  });
  it("writes the date range without repeating month or year", () => {
    expect(trafficRangeLabel(stats(["2026-11-19", "2026-12-18"]))).toBe("19 Nov – 18 Dec 2026");
    expect(trafficRangeLabel(stats(["2026-12-01", "2026-12-30"]))).toBe("1 – 30 Dec 2026");
    expect(trafficRangeLabel(stats(["2026-12-20", "2027-01-18"]))).toBe("20 Dec 2026 – 18 Jan 2027");
    expect(trafficRangeLabel(stats(["2026-12-02"]))).toBe("2 Dec 2026");
  });
});
