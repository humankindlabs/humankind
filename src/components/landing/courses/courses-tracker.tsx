// src/components/landing/courses/courses-tracker.tsx
//
// What /hi/courses reports to the app's Insights → Pages (John 12/12: "we need to add the tracking also to insight
// pages"), the same way the join and earn pages do (landing_page "courses"):
//   landing.page_view   once when the page opens, with the ad tags it was opened with
//   landing.cta_click   the hero's buttons and the cover ("Start a Course", "Get Started Today"), and a library card's
//                       "Choose this library" (action choose_library, where = the library)
//   landing.plan        the picker's "Continue": the libraries ticked (tier, "a,b", "all" or "none"), monthly or yearly
//                       (every), and the membership picked (action: online, full, or member for "already a member")
//   landing.lesson      the free course is started, or one of its lessons opened, from the page (it plays in the app)
// The page itself is drawn on the server, so its links carry what to report as data attributes and one listener here
// reads them. A link to the app also takes this page's ad tags with it, so a sign-up is credited to the ad.
"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics/client";

export const COURSES_KEY = "courses";
const TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "aff"];

/** an event of this page */
export function trackCourses(event: string, properties: Record<string, unknown>): void {
  void trackEvent(event, "marketing", { landing_page: COURSES_KEY, ...properties }, "humankind.center");
}

export function CoursesTracker({ app, open }: { app: string; open: boolean }) {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    trackCourses("landing.page_view", {
      path: window.location.pathname, url: window.location.href, referrer: document.referrer || null,
      utm_source: params.get("utm_source"), utm_medium: params.get("utm_medium"), utm_campaign: params.get("utm_campaign"),
      open,
    });
  }, [open]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link) return;
      // the ad tags ride along to the app (only to the app, and only the known tags)
      try {
        const to = new URL(link.href);
        if (to.origin === new URL(app).origin) {
          const here = new URLSearchParams(window.location.search);
          for (const k of TAGS) {
            const v = here.get(k);
            if (v && !to.searchParams.has(k)) to.searchParams.set(k, v.slice(0, 120));
          }
          link.href = to.toString();
        }
      } catch { /* not an address: left as it is */ }
      const event = link.dataset.hkEvent;
      if (!event) return;
      const properties: Record<string, unknown> = {};
      for (const k of ["action", "where", "tier", "every"] as const) {
        const v = link.dataset[`hk${k[0].toUpperCase()}${k.slice(1)}`];
        if (v) properties[k] = v;
      }
      trackCourses(event, properties);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [app]);

  return null;
}
