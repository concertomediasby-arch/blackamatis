import { normPath } from "./nav";

/** localStorage key of the visitor's random anonymous id (no cookie, no IP). */
export const VISITOR_KEY = "ba-visitor";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isVisitorId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

/** Path stored for a page view: no trailing slash, no query or hash, at most 200 characters. */
export function trackPath(pathname: string | null | undefined): string {
  const p = normPath((pathname ?? "/").split(/[?#]/)[0]);
  return p.slice(0, 200);
}

/** Pages that are not counted: the editor and the print sheet. */
export function isTracked(path: string): boolean {
  return !/^\/(editor|print)(\/|$)/.test(path);
}

export type TrafficDay = { day: string; visitors: number; views: number };
export type TrafficCount = { visitors: number; views: number };
export type TrafficStats = {
  today: string;
  days: TrafficDay[];
  totals: { today: TrafficCount; d7: TrafficCount; d30: TrafficCount };
};

const count = (x: unknown): TrafficCount => {
  const o = (x ?? {}) as Record<string, unknown>;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
  return { visitors: n(o.visitors), views: n(o.views) };
};

/** Reads the traffic_stats() result; null when the reply is not usable (e.g. not an editor). */
export function parseTrafficStats(raw: unknown): TrafficStats | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.today !== "string" || !Array.isArray(o.days)) return null;
  const days = o.days
    .filter((d): d is Record<string, unknown> => !!d && typeof d === "object" && typeof (d as Record<string, unknown>).day === "string")
    .map((d) => ({ day: d.day as string, ...count(d) }))
    .sort((a, b) => a.day.localeCompare(b.day));
  const t = (o.totals ?? {}) as Record<string, unknown>;
  return { today: o.today, days, totals: { today: count(t.today), d7: count(t.d7), d30: count(t.d30) } };
}

/** A clean upper bound for the chart's y axis and its tick values (0 and 2–4 steps). */
export function niceAxis(max: number): { top: number; ticks: number[] } {
  if (!(max > 0)) return { top: 4, ticks: [0, 2, 4] };
  const rough = max / 4;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= rough) ?? 10 * mag;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return { top, ticks };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const parts = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return { y, m: MONTHS[m - 1] ?? "", d };
};

/** "19 Nov – 18 Dec 2026", "1 – 30 Dec 2026" or "20 Dec 2026 – 18 Jan 2027" for the days in the stats. */
export function trafficRangeLabel(stats: TrafficStats): string {
  const a = parts(stats.days[0]?.day ?? stats.today);
  const b = parts(stats.days[stats.days.length - 1]?.day ?? stats.today);
  if (a.y !== b.y) return `${a.d} ${a.m} ${a.y} – ${b.d} ${b.m} ${b.y}`;
  if (a.m !== b.m) return `${a.d} ${a.m} – ${b.d} ${b.m} ${b.y}`;
  if (a.d !== b.d) return `${a.d} – ${b.d} ${b.m} ${b.y}`;
  return `${b.d} ${b.m} ${b.y}`;
}

/** File name of the share image. */
export const trafficImageName = (stats: TrafficStats) =>
  `black-amethyst-traffic-${stats.days[0]?.day ?? stats.today}-to-${stats.today}.png`;
