"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { VISITOR_KEY, isTracked, isVisitorId, trackPath } from "@/lib/traffic";

let memoryId: string | null = null;

/** The visitor's random anonymous id, kept in localStorage (in memory when storage is blocked). */
function visitorId(): string | null {
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (isVisitorId(saved)) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    try {
      memoryId ??= crypto.randomUUID();
      return memoryId;
    } catch {
      return null;
    }
  }
}

/**
 * Counts one page view per page opened, for editor › Traffic.
 * Stores only the path and a random id; no IP, no cookie. Signed-in editors and
 * automated browsers are not counted. Never shows anything and never fails loudly.
 */
export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const path = trackPath(pathname);
    if (!isTracked(path)) return;
    if (typeof navigator !== "undefined" && navigator.webdriver) return;
    const db = createClient();
    if (!db) return;
    let alive = true;
    (async () => {
      try {
        // Stored session only (no network): editors browsing their own site are not counted.
        const { data } = await db.auth.getSession();
        if (!alive || data.session) return;
        const id = visitorId();
        if (!id) return;
        await db.rpc("track_view", { p_path: path, p_visitor: id });
      } catch {
        // counting is best effort
      }
    })();
    return () => {
      alive = false;
    };
  }, [pathname]);

  return null;
}
