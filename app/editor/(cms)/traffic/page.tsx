"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, PageTitle, btn } from "@/components/editor/Field";
import { useEditor } from "@/components/editor/EditorProvider";
import { TrafficChart, dayLabel } from "@/components/editor/TrafficChart";
import { createClient } from "@/lib/supabase/client";
import { trafficImage } from "@/components/editor/trafficImage";
import { parseTrafficStats, trafficImageName, type TrafficCount, type TrafficStats } from "@/lib/traffic";

const fmt = (n: number) => n.toLocaleString("en-US");

function Tile({ label, c }: { label: string; c: TrafficCount }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-editor-border bg-white p-4">
      <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#55535c]">{label}</span>
      <span className="font-display text-5xl font-extrabold leading-none tabular-nums">{fmt(c.visitors)}</span>
      <span className="text-sm text-[#2e2e34]">
        visitor{c.visitors === 1 ? "" : "s"} · <b className="tabular-nums">{fmt(c.views)}</b> page view{c.views === 1 ? "" : "s"}
      </span>
    </div>
  );
}

/** Editor › Traffic: visitors and page views per day, counted by the site itself. */
export default function TrafficPage() {
  const { session } = useEditor();
  const live = session.mode === "supabase";
  const [stats, setStats] = useState<TrafficStats | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">(live ? "loading" : "ready");
  const [at, setAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    const db = createClient();
    if (!db) return;
    setState("loading");
    const { data, error } = await db.rpc("traffic_stats", { p_days: 30 });
    const s = error ? null : parseTrafficStats(data);
    setStats(s);
    setState(s ? "ready" : "error");
    setAt(new Date());
  }, []);

  useEffect(() => {
    if (live) void load();
  }, [live, load]);

  const total = stats?.days.reduce((a, d) => a + d.views, 0) ?? 0;

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const download = async () => {
    if (!stats) return;
    setSaving(true);
    setSaveError("");
    try {
      const url = URL.createObjectURL(await trafficImage(stats));
      const a = document.createElement("a");
      a.href = url;
      a.download = trafficImageName(stats);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "The image could not be made.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Traffic">
        How many people open the public site. Each browser counts as one visitor per day; every page opened is a page
        view. Counted by the site itself: no IP address and no cookies are stored, and signed-in editors are not
        counted. Days run on Jakarta time (WIB).
      </PageTitle>

      {!live ? (
        <Card>
          <p className="m-0 text-sm text-[#4a4852]">Preview mode: traffic is counted on the live site only.</p>
        </Card>
      ) : state === "error" ? (
        <Card>
          <p className="m-0 text-sm text-red-700" role="alert">
            Traffic could not be loaded.
          </p>
          <button type="button" className={`${btn.secondary} self-start`} onClick={load}>
            Try again
          </button>
        </Card>
      ) : (
        <>
          <section aria-label="Totals" className="grid gap-4 sm:grid-cols-3">
            {stats ? (
              <>
                <Tile label="Today" c={stats.totals.today} />
                <Tile label="Last 7 days" c={stats.totals.d7} />
                <Tile label="Last 30 days" c={stats.totals.d30} />
              </>
            ) : (
              [0, 1, 2].map((i) => <div key={i} className="h-[124px] animate-pulse rounded-2xl bg-white/70" />)
            )}
          </section>

          <Card
            title="Last 30 days"
            actions={
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btn.secondary} onClick={download} disabled={!stats || saving}>
                  {saving ? "Making image…" : "Download image (PNG)"}
                </button>
                <button type="button" className={btn.secondary} onClick={load} disabled={state === "loading"}>
                  {state === "loading" ? "Loading…" : "Refresh"}
                </button>
              </div>
            }
          >
            {saveError && (
              <p className="m-0 text-sm text-red-700" role="alert">
                {saveError}
              </p>
            )}
            {stats ? (
              <>
                <TrafficChart days={stats.days} />
                {total === 0 && (
                  <p className="m-0 text-sm text-[#55535c]">
                    No visits counted yet. Counting started with this update; earlier visits are not known.
                  </p>
                )}
                <details>
                  <summary className="cursor-pointer text-sm font-semibold">Show as table</summary>
                  <table className="mt-3 w-full max-w-md border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-editor-border text-left">
                        <th className="py-1.5 font-semibold">Day</th>
                        <th className="py-1.5 text-right font-semibold">Visitors</th>
                        <th className="py-1.5 text-right font-semibold">Page views</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...stats.days].reverse().map((d) => (
                        <tr key={d.day} className="border-b border-editor-border/60">
                          <td className="py-1.5">{dayLabel(d.day, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</td>
                          <td className="py-1.5 text-right tabular-nums">{fmt(d.visitors)}</td>
                          <td className="py-1.5 text-right tabular-nums">{fmt(d.views)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
                {at && (
                  <p className="m-0 text-xs text-[#55535c]">
                    Updated {at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                )}
              </>
            ) : (
              <div className="h-[240px] animate-pulse rounded-xl bg-[#F4F2EC]" />
            )}
          </Card>
        </>
      )}
    </div>
  );
}
