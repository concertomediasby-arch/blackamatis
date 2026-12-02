"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "@/components/ui/Arrow";
import { CarPhoto } from "./CarPhoto";
import { Carousel } from "./PhotoSlider";
import { EditPencil } from "./EditMode";
import type { CarPhotoLayout } from "@/lib/photo";
import { headlineCss, type HeadlineStyle, type HomeLayout } from "@/lib/page-layout";
import { SiteHeader } from "./SiteHeader";

type Face = "dark" | "light";

const FACES = {
  dark: {
    bg: "#000231",
    word: "#E5A90A",
    ink: "#F2F0E6",
    muted: "#C9C6CF",
    accent: "#E5A90A",
    car: "#000000",
    carGlass: "#14254D",
    light: "#FEF112",
    speck: "#E5A90A",
    ctaBg: "#E5A90A",
    ctaFg: "#000231",
    line: "rgba(242,240,230,0.4)",
    glass: "rgba(1,20,53,0.55)",
    glassBorder: "rgba(255,255,255,0.16)",
    orbA: "#E5A90A",
    orbB: "#00006A",
  },
  light: {
    bg: "#FEF112",
    word: "#000000",
    ink: "#000000",
    muted: "#2E2E34",
    accent: "#00006A",
    car: "#011435",
    carGlass: "#2B4377",
    light: "#E5A90A",
    speck: "#000000",
    ctaBg: "#000000",
    ctaFg: "#FEF112",
    line: "rgba(0,0,0,0.4)",
    glass: "rgba(255,255,255,0.34)",
    glassBorder: "rgba(255,255,255,0.75)",
    orbA: "#E5A90A",
    orbB: "#FFFFFF",
  },
} as const;

/** Section index on the right edge. */
const SECTIONS = [
  { href: "#top", label: "Build" },
  { href: "#start", label: "Ways in" },
  { href: "#vehicle", label: "Details" },
];

type Props = {
  /** Paragraph style of the headline and the phone gap under the car (editor › Page layouts › Home). */
  headline: HomeLayout;
  /** The team's hero text (lib/home.ts › heroText). */
  text: {
    eyebrow: string;
    titleLines: string[];
    intro: string;
    cta: string;
    showStrip: boolean;
    /** Winner styling (gold badge + gold last line). */
    champion?: boolean;
  };
  /** Cut-out car photos: the main one first, then the extra hero photos. */
  carPhotoUrls: string[];
  carLayout: CarPhotoLayout;
  instagramUrl: string | null;
  /** Thumbnail for the judges' card (e.g. the system diagram). */
  judgeThumbUrl: string | null;
};

/**
 * Landing hero, one screen tall: AMETHYST large and faint behind the car,
 * the car on the right, the headline bottom left, a judges' card,
 * a section index and a vertical scroll cue on the right edge.
 */
export function Hero({
  text,
  headline,
  carPhotoUrls,
  carLayout,
  instagramUrl,
  judgeThumbUrl,
}: Props) {
  // The hero shows the dark face; the light palette stays for a future switch.
  const [face] = useState<Face>("dark");
  const f = FACES[face];
  const pencilTone = face === "dark" ? "dark" : "light";

  return (
    <section
      id="top"
      aria-label="Hero"
      className={`relative flex min-h-[100svh] flex-col overflow-hidden ${face === "light" ? "on-light" : ""}`}
      style={{ background: f.bg, color: f.ink }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <div
          className="orb right-[20%] top-[-180px] h-[640px] w-[640px] opacity-35 blur-[140px]"
          style={{ background: f.orbA }}
        />
        <div
          className="orb bottom-[-200px] left-[-120px] h-[520px] w-[520px] opacity-70 blur-[120px]"
          style={{ background: f.orbB }}
        />
      </div>

      {/* AMETHYST, large and faint, behind everything */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[16%] z-0 flex justify-center"
      >
        <span
          className="select-none font-display font-black leading-[0.8]"
          style={{
            fontSize: "clamp(100px, min(19.5vw, 33vh), 380px)",
            color: "rgba(242,240,230,0.06)",
          }}
        >
          AMETHYST
        </span>
      </div>

      <SiteHeader face={face} inHero />

      <div
        className="relative z-10 grid flex-1 grid-cols-1 content-start gap-6 px-8 pb-6 pt-6 sm:px-[72px] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:content-stretch lg:pr-[140px] lg:pl-[88px]"
        style={{ "--phg": `${headline.phone_gap}px` } as React.CSSProperties}
      >
        {/* Car */}
        <div className="relative flex flex-col items-center justify-center gap-4 lg:order-2 lg:pt-6">
          <EditPencil
            href="/editor/vehicle/#f-car-photo"
            label="Car photo"
            className="right-[2%] top-[4%]"
            tone={pencilTone}
          />
          <div
            className="relative w-full lg:w-[104%] lg:-mr-[4%]"
            style={{ maxWidth: "min(1240px, 124vh)" }}
          >
            {carPhotoUrls.length > 0 ? (
              <Carousel
                variant="bare"
                label="Photos of the car"
                showCaption={false}
                footerClassName="justify-end"
                slides={carPhotoUrls.map((url, i) => ({
                  id: `${i}-${url}`,
                  url,
                }))}
                renderSlide={(sl) => (
                  <div className="pointer-events-none select-none px-[2%]">
                    <CarPhoto
                      url={sl.url}
                      layout={carLayout}
                      className="max-w-none"
                    />
                  </div>
                )}
              />
            ) : (
              <svg
                role="img"
                aria-label="Honda Odyssey silhouette (car photo not uploaded yet)"
                viewBox="0 0 810 330"
                className="relative h-auto w-full drop-shadow-[0_40px_40px_rgba(0,0,0,0.45)]"
              >
                <path
                  d="M30 255 C30 225 45 205 80 195 L190 170 L285 75 C298 62 312 58 330 58 L705 58 C735 58 750 72 756 95 L778 205 C782 225 780 250 768 258 L702 262 A62 62 0 0 0 578 262 L267 262 A62 62 0 0 0 143 262 L45 262 C35 262 30 260 30 255 Z"
                  fill={f.car}
                />
                <path
                  d="M300 80 L250 162 L420 162 L420 80 Z M436 80 L436 162 L600 162 L600 80 Z M616 80 L616 162 L738 162 L727 102 C724 88 716 80 702 80 Z"
                  fill={f.carGlass}
                />
                {[205, 640].map((cx) => (
                  <g key={cx}>
                    <circle cx={cx} cy="262" r="52" fill="#000" />
                    <circle cx={cx} cy="262" r="28" fill={f.carGlass} />
                  </g>
                ))}
              </svg>
            )}
          </div>
        </div>

        {/* Headline, bottom left */}
        <div className="relative flex flex-col justify-end pt-[var(--phg)] lg:order-1 lg:pb-10 lg:pt-10">
          <EditPencil
            href="/editor/vehicle/#home-hero"
            label="Landing page text"
            className="right-0 top-2"
            tone={pencilTone}
          />
          <HeroHeadline text={text} headline={headline} />
        </div>
      </div>

      {/* Judges' card, bottom */}
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 px-5 pb-6 sm:px-8 lg:pl-14 lg:pr-[140px]">
        <div className="flex gap-1">
          <a
            href={instagramUrl ?? "#contact"}
            aria-label="Instagram"
            className="inline-flex h-11 w-11 items-center justify-center"
            style={{ color: f.ink }}
            {...(instagramUrl
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.6" />
            </svg>
          </a>
          <a
            href="#contact"
            aria-label="Contact"
            className="inline-flex h-11 w-11 items-center justify-center"
            style={{ color: f.ink }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <path d="M3 7l9 6 9-6" />
            </svg>
          </a>
        </div>
        <Link
          href="/judge"
          className="group flex items-center gap-4 rounded-2xl border p-1.5 pr-6 backdrop-blur-[24px]"
          style={{ borderColor: f.glassBorder, background: "rgba(0,0,0,0.55)" }}
        >
          <span
            className="relative h-14 w-24 overflow-hidden rounded-xl"
            style={{ background: f.glass }}
          >
            {judgeThumbUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- static export, small thumbnail
              <img
                src={judgeThumbUrl}
                alt=""
                className="h-full w-full object-cover opacity-80"
              />
            )}
          </span>
          <span className="flex flex-col leading-tight">
            <span
              className="font-mono text-[10px] uppercase tracking-[0.14em]"
              style={{ color: f.muted }}
            >
              For judges
            </span>
            <span className="font-semibold uppercase tracking-[0.04em]">
              Check the install
            </span>
          </span>
          <ArrowUpRight />
        </Link>
      </div>

      {/* Right edge: section dots and a vertical scroll cue */}
      <nav
        aria-label="Sections"
        className="absolute right-10 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-1 lg:flex"
      >
        {SECTIONS.filter((x) => text.showStrip || x.href !== "#vehicle").map(
          (x, i) => (
            <a
              key={x.href}
              href={x.href}
              className="flex h-8 w-8 items-center justify-center"
              aria-label={x.label}
              aria-current={i === 0 ? "true" : undefined}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: i === 0 ? f.accent : f.line }}
              />
            </a>
          ),
        )}
      </nav>
      <a
        href="#start"
        className="absolute bottom-0 right-10 z-10 hidden h-[34vh] w-16 flex-col items-center justify-between rounded-t-2xl border border-b-0 py-5 font-mono text-[11px] uppercase tracking-[0.16em] lg:flex"
        style={{
          borderColor: f.glassBorder,
          background: f.glass,
          color: f.muted,
        }}
      >
        <span className="[writing-mode:vertical-rl] rotate-180">
          Scroll to explore
        </span>
        <span aria-hidden="true" style={{ color: f.accent }}>
          ↓
        </span>
      </a>
    </section>
  );
}

/**
 * The hero's eyebrow, headline, short copy and button (dark face). Used by the
 * hero and by the Home preview in the editor; the gap between them is the
 * headline's spacing setting.
 */
export function HeroHeadline({
  text,
  headline,
}: {
  text: Props["text"];
  headline: HeadlineStyle;
}) {
  const f = FACES.dark;
  return (
    <div className="flex flex-col" style={{ gap: `${headline.spacing}px` }}>
      {text.champion ? (
        <span
          className="inline-flex max-w-full items-center gap-3 self-start rounded-2xl py-2.5 pl-3.5 pr-5 shadow-[0_0_0_1px_rgba(229,169,10,0.35),0_10px_30px_rgba(229,169,10,0.28)]"
          style={{ background: f.accent, color: "#000231" }}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="flex-none"
          >
            <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
            <path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.9M17 6h2.5a2.5 2.5 0 0 1-2.6 3.9" />
          </svg>
          {/* "Event · Result" reads as two lines: the event small, the result bold. */}
          <span className="flex min-w-0 flex-col font-mono uppercase">
            {text.eyebrow.split(" · ").length > 1 ? (
              <>
                <span className="text-[11px] tracking-[0.14em] opacity-80">
                  {text.eyebrow.split(" · ")[0]}
                </span>
                <span className="text-[13px] font-medium tracking-[0.1em]">
                  {text.eyebrow.split(" · ").slice(1).join(" · ")}
                </span>
              </>
            ) : (
              <span className="text-[12px] tracking-[0.14em]">{text.eyebrow}</span>
            )}
          </span>
        </span>
      ) : (
        <span
          className="font-mono text-[12px] uppercase tracking-[0.16em]"
          style={{ color: f.accent }}
        >
          {text.eyebrow}
        </span>
      )}
      <h1
        className="display m-0 font-black"
        style={headlineCss(
          headline,
          48,
          (k) => `min(${5.4 * k}vw, ${9 * k}vh)`,
          104,
        )}
      >
        {text.titleLines.map((line, i) => (
          <span
            key={i}
            className="block"
            style={
              text.champion && i === text.titleLines.length - 1 && i > 0
                ? { color: f.accent }
                : undefined
            }
          >
            {line}
          </span>
        ))}
      </h1>
      <p
        className="m-0 max-w-[380px] text-[17px] leading-relaxed"
        style={{ color: f.muted }}
      >
        {text.intro}
      </p>
      <a
        href="#start"
        className="group inline-flex min-h-12 items-center gap-3 self-start rounded-full border py-1.5 pl-6 pr-1.5 font-semibold uppercase tracking-[0.06em]"
        style={{ borderColor: f.line, color: f.ink }}
      >
        {text.cta}
        <span
          className="flex h-10 w-10 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5"
          style={{ background: f.ctaBg, color: f.ctaFg }}
        >
          <span aria-hidden="true">→</span>
        </span>
      </a>
    </div>
  );
}
