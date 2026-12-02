"use client";

import { useEffect, useRef, useState } from "react";
import { niceAxis, type TrafficDay } from "@/lib/traffic";

/** Series colours (checked for colour-blind separation and 3:1 contrast on white). */
export const SERIES = [
  { key: "visitors", label: "Visitors", color: "#B07D00" },
  { key: "views", label: "Page views", color: "#3A3FC4" },
] as const;

const H = 240;
const PAD = { top: 12, right: 8, bottom: 28, left: 40 };
const MIN_BAND = 22;

export const dayLabel = (day: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });

const fmt = (n: number) => n.toLocaleString("en-US");

/** A column path with a 4px rounded top and a square base. */
function column(x: number, y: number, w: number, h: number) {
  if (h <= 0) return "";
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/** Grouped columns per day (visitors, page views) with a hover / keyboard tooltip. */
export function TrafficChart({ days }: { days: TrafficDay[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // On narrow screens the chart scrolls sideways: start at the latest days.
  useEffect(() => {
    const el = wrap.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [days, width]);

  const n = Math.max(days.length, 1);
  const w = Math.max(width, PAD.left + PAD.right + n * MIN_BAND);
  const plotW = w - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const band = plotW / n;
  const barW = Math.min(12, Math.max(4, (band - 6 - 2) / 2));
  const max = Math.max(0, ...days.map((d) => Math.max(d.visitors, d.views)));
  const { top, ticks } = niceAxis(max);
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;
  const labelEvery = band < 30 ? 5 : band < 48 ? 3 : 1;
  const a = active !== null ? days[active] : null;

  const onKey = (e: React.KeyboardEvent) => {
    if (!days.length) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      setActive((i) => (i === null ? days.length - 1 : Math.min(days.length - 1, Math.max(0, i + d))));
    } else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(days.length - 1);
    else if (e.key === "Escape") setActive(null);
  };

  const tipLeft = active !== null ? PAD.left + band * (active + 0.5) : 0;

  return (
    <div className="flex flex-col gap-3">
      <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm text-[#2e2e34]" aria-label="Legend">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span aria-hidden="true" className="inline-block size-3 rounded-[3px]" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>
      <div ref={wrap} className="relative overflow-x-auto">
        <svg
          width={w}
          height={H}
          role="img"
          aria-label={`Visitors and page views per day, ${days.length ? `${dayLabel(days[0].day)} to ${dayLabel(days[days.length - 1].day)}` : "no data"}. Use the left and right arrow keys to read each day; the table below lists every value.`}
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
          onMouseLeave={() => setActive(null)}
          className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-prussian"
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={w - PAD.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#B9B6AD" : "#ECEAE3"} strokeWidth={1} />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="#55535c">
                {fmt(t)}
              </text>
            </g>
          ))}
          {days.map((d, i) => {
            const x0 = PAD.left + band * i + (band - (barW * 2 + 2)) / 2;
            return (
              <g key={d.day}>
                {active === i && <rect x={PAD.left + band * i} y={PAD.top} width={band} height={plotH} fill="#F4F2EC" />}
                <path d={column(x0, y(d.visitors), barW, y(0) - y(d.visitors))} fill={SERIES[0].color} />
                <path d={column(x0 + barW + 2, y(d.views), barW, y(0) - y(d.views))} fill={SERIES[1].color} />
                {(i % labelEvery === (n - 1) % labelEvery || i === n - 1) && (
                  <text x={PAD.left + band * (i + 0.5)} y={H - 8} textAnchor="middle" fontSize={11} fill="#55535c">
                    {dayLabel(d.day)}
                  </text>
                )}
                <rect
                  x={PAD.left + band * i}
                  y={PAD.top}
                  width={band}
                  height={plotH + PAD.bottom}
                  fill="transparent"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                />
              </g>
            );
          })}
        </svg>
        {a && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 z-10 min-w-36 rounded-xl border border-editor-border bg-white px-3 py-2 text-sm shadow-lg"
            style={{ left: Math.min(Math.max(tipLeft, 80), w - 80), transform: "translateX(-50%)" }}
          >
            <div className="font-semibold">{dayLabel(a.day, { weekday: "short", day: "numeric", month: "short" })}</div>
            {SERIES.map((s) => (
              <div key={s.key} className="flex items-center justify-between gap-4 text-[#2e2e34]">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="inline-block size-2.5 rounded-[2px]" style={{ background: s.color }} />
                  {s.label}
                </span>
                <b className="tabular-nums">{fmt(a[s.key])}</b>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
