"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Home: the highlight video right under the hero, 16:9. It plays muted on a
 * loop while it is on screen and pauses when scrolled away; with reduced
 * motion it waits for the visitor and shows the player controls instead.
 */
export function HighlightVideo({ url, title }: { url: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduce, setReduce] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(still);
    // Set muted as a property too: some browsers only autoplay when it is set this way.
    el.muted = true;
    el.defaultMuted = true;
    if (still) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [url]);

  // A file the browser cannot play (e.g. HEVC on Chrome for Windows) would be a black box: leave the section out.
  if (failed) return null;

  return (
    <section
      aria-label={title || "Highlight video"}
      className="flex flex-col gap-5 px-3 pt-8 sm:px-6 lg:px-10"
    >
      {title && (
        <div className="flex flex-col gap-2 px-3 sm:px-6">
          <span className="eyebrow text-amber">Highlight</span>
          <h2 className="display m-0 text-[clamp(36px,4.6vw,60px)] font-black leading-none">
            {title}
          </h2>
        </div>
      )}
      <div className="relative aspect-video w-full overflow-hidden rounded-[32px] border border-white/10 bg-black">
        <video
          ref={ref}
          src={url}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setFailed(true)}
          controls={reduce}
          aria-label={title || "Black Amethyst highlight video"}
        />
      </div>
    </section>
  );
}
