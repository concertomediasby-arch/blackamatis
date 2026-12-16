import { niceAxis, trafficRangeLabel, type TrafficCount, type TrafficStats } from "@/lib/traffic";
import { SERIES } from "./TrafficChart";

/** Size of the share image in CSS pixels (portrait 4:5, fits Instagram and WhatsApp); drawn at 2×. */
export const IMAGE_W = 1080;
export const IMAGE_H = 1350;
const SCALE = 2;

const [VISITORS, VIEWS] = SERIES;

const C = {
  prussian: "#000231",
  amber: "#E5A90A",
  text: "#F2F0E6",
  muted: "#C9C6CF",
  surface: "#F4F2EC",
  border: "#D9D6CC",
  ink: "#16161A",
  inkMuted: "#4A4852",
  grid: "#E4E1D8",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const short = (day: string) => {
  const [, m, d] = day.split("-").map(Number);
  return `${d} ${MONTHS[m - 1] ?? ""}`;
};
const fmt = (n: number) => n.toLocaleString("en-US");

/** The page's own fonts (next/font sets them as CSS variables on <html>). */
function fonts() {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    display: v("--font-big-shoulders", "Impact, sans-serif"),
    body: v("--font-inter", "system-ui, sans-serif"),
    mono: v("--font-jetbrains", "ui-monospace, monospace"),
  };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Text with letter spacing (canvas letterSpacing is not in every browser). */
function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, em: number, size: number) {
  let cx = x;
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + em * size;
  }
  return cx - x - em * size;
}

/** Draws the traffic numbers as a shareable PNG. */
export async function trafficImage(stats: TrafficStats): Promise<Blob> {
  const f = fonts();
  await Promise.all(
    [`800 10px ${f.display}`, `400 10px ${f.body}`, `600 10px ${f.body}`, `500 10px ${f.mono}`].map((spec) =>
      document.fonts.load(spec).catch(() => []),
    ),
  );
  await document.fonts.ready;

  const canvas = document.createElement("canvas");
  canvas.width = IMAGE_W * SCALE;
  canvas.height = IMAGE_H * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = "alphabetic";

  const M = 60; // outer margin

  // Background
  ctx.fillStyle = C.surface;
  ctx.fillRect(0, 0, IMAGE_W, IMAGE_H);

  // Header band
  const headH = 300;
  ctx.fillStyle = C.prussian;
  ctx.fillRect(0, 0, IMAGE_W, headH);
  const glow = ctx.createRadialGradient(IMAGE_W - 120, 40, 0, IMAGE_W - 120, 40, 420);
  glow.addColorStop(0, "rgba(229,169,10,0.32)");
  glow.addColorStop(1, "rgba(229,169,10,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, IMAGE_W, headH);

  ctx.fillStyle = C.amber;
  ctx.font = `500 22px ${f.mono}`;
  spaced(ctx, "WEBSITE TRAFFIC", M, 92, 0.16, 22);

  ctx.fillStyle = C.text;
  ctx.font = `800 92px ${f.display}`;
  spaced(ctx, "BLACK AMETHYST", M, 190, 0.02, 92);

  ctx.fillStyle = C.muted;
  ctx.font = `400 28px ${f.body}`;
  ctx.fillText(`${trafficRangeLabel(stats)} · Jakarta time (WIB)`, M, 248);

  // Totals
  const tileY = headH + 40;
  const tileH = 220;
  const gap = 24;
  const tileW = (IMAGE_W - 2 * M - 2 * gap) / 3;
  const tiles: [string, TrafficCount][] = [
    ["TODAY", stats.totals.today],
    ["LAST 7 DAYS", stats.totals.d7],
    ["LAST 30 DAYS", stats.totals.d30],
  ];
  tiles.forEach(([label, c], i) => {
    const x = M + i * (tileW + gap);
    roundRect(ctx, x, tileY, tileW, tileH, 24);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const px = x + 26;
    ctx.fillStyle = C.inkMuted;
    ctx.font = `500 18px ${f.mono}`;
    spaced(ctx, label, px, tileY + 46, 0.14, 18);
    ctx.fillStyle = C.ink;
    ctx.font = `800 84px ${f.display}`;
    ctx.fillText(fmt(c.visitors), px, tileY + 136);
    ctx.fillStyle = C.inkMuted;
    ctx.font = `400 21px ${f.body}`;
    ctx.fillText(`visitor${c.visitors === 1 ? "" : "s"}`, px, tileY + 170);
    ctx.font = `600 21px ${f.body}`;
    ctx.fillStyle = C.ink;
    const views = fmt(c.views);
    ctx.fillText(views, px, tileY + 198);
    const vw = ctx.measureText(views).width;
    ctx.font = `400 21px ${f.body}`;
    ctx.fillStyle = C.inkMuted;
    ctx.fillText(` page view${c.views === 1 ? "" : "s"}`, px + vw, tileY + 198);
  });

  // Chart card
  const cardY = tileY + tileH + 32;
  const cardH = IMAGE_H - cardY - 110;
  roundRect(ctx, M, cardY, IMAGE_W - 2 * M, cardH, 28);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = C.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const cx = M + 32;
  ctx.fillStyle = C.ink;
  ctx.font = `600 30px ${f.body}`;
  ctx.fillText("Visitors and page views per day", cx, cardY + 58);

  // Legend
  let lx = cx;
  const ly = cardY + 100;
  for (const s of [VISITORS, VIEWS]) {
    roundRect(ctx, lx, ly - 15, 18, 18, 4);
    ctx.fillStyle = s.color;
    ctx.fill();
    ctx.fillStyle = C.inkMuted;
    ctx.font = `400 21px ${f.body}`;
    ctx.fillText(s.label, lx + 28, ly);
    lx += 28 + ctx.measureText(s.label).width + 36;
  }

  // Plot area
  const left = cx + 56;
  const right = IMAGE_W - M - 32;
  const top = cardY + 140;
  const bottom = cardY + cardH - 64;
  const days = stats.days;
  const max = Math.max(0, ...days.map((d) => Math.max(d.visitors, d.views)));
  const axis = niceAxis(max);
  const y = (v: number) => bottom - (v / axis.top) * (bottom - top);

  ctx.font = `500 17px ${f.mono}`;
  ctx.textAlign = "right";
  for (const t of axis.ticks) {
    ctx.strokeStyle = t === 0 ? C.border : C.grid;
    ctx.lineWidth = t === 0 ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(left, Math.round(y(t)) + 0.5);
    ctx.lineTo(right, Math.round(y(t)) + 0.5);
    ctx.stroke();
    ctx.fillStyle = C.inkMuted;
    ctx.fillText(fmt(t), left - 12, y(t) + 6);
  }

  const band = (right - left) / Math.max(days.length, 1);
  const barW = Math.max(2, Math.min(18, (band - 4) / 2));
  days.forEach((d, i) => {
    const mid = left + band * (i + 0.5);
    const bars: [number, string][] = [
      [d.visitors, VISITORS.color],
      [d.views, VIEWS.color],
    ];
    bars.forEach(([v, color], j) => {
      if (v <= 0) return;
      const x = mid - barW - 1 + j * (barW + 2);
      const h = Math.max(2, bottom - y(v));
      roundRect(ctx, x, bottom - h, barW, h, [Math.min(4, barW / 2), Math.min(4, barW / 2), 0, 0]);
      ctx.fillStyle = color;
      ctx.fill();
    });
  });

  // X labels: every 7th day counted back from the last, so the newest day is always labelled.
  ctx.textAlign = "center";
  ctx.fillStyle = C.inkMuted;
  ctx.font = `500 17px ${f.mono}`;
  days.forEach((d, i) => {
    if ((days.length - 1 - i) % 7 !== 0) return;
    ctx.fillText(short(d.day).toUpperCase(), left + band * (i + 0.5), bottom + 32);
  });
  ctx.textAlign = "left";

  // Footer
  ctx.fillStyle = C.prussian;
  ctx.font = `500 22px ${f.mono}`;
  spaced(ctx, "BLACKAMETHYST.CONCERTO.ID", M, IMAGE_H - 52, 0.12, 22);
  ctx.textAlign = "right";
  ctx.fillStyle = C.inkMuted;
  ctx.font = `400 19px ${f.body}`;
  ctx.fillText("Counted by the site itself · no cookies", IMAGE_W - M, IMAGE_H - 52);
  ctx.textAlign = "left";

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The image could not be made."))), "image/png"),
  );
}
