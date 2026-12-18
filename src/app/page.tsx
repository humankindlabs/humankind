// src/app/page.tsx
//
// The homepage (John 12/18: "for the homepage I really like this - https://humankind.center/hi/join"): the /hi/join
// page, with the site's menu and promo bar over it, the plans to pick from (Free, Online Access, Online Access + all
// courses, Full; no Kids plan while it is not promoted), the events coming up with their own pictures, the two 24/7
// channels ROOT and ORBIT, and the courses. Everything comes from the app, server to server: the pictures and counts
// (/api/public/posters), the events and the promo bar (/api/public/homepage-data), the prices (/learn/catalog).
// The page before this one (heroes A-D and the sections in components/homepage) is kept in the repo, unused.

import { pageMeta } from "@/config/metadata";
export const metadata = pageMeta.home;

import { MarketingNav } from "@/components/marketing/marketing-nav";
import { PromoBar } from "@/components/marketing/promo-bar";
import { JoinLanding, type JoinData, type HomeExtras, type Upcoming } from "@/components/landing/join-landing";

const APP = "https://app.humankind.center";

type PromoFeed = { slides: Array<{ label: string; message: string; strong?: string; cta: string; href: string; sale: boolean }>; everySeconds: number };

const SALE_NONE: JoinData["sale"] = { open: false, label: "", code: "", until: "", monthPrice: 11, yearPrice: 111, yearAfter: 111, perMonth: 10, href: `${APP}/register?tier=online` };

async function json(path: string, seconds: number): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${APP}${path}`, { next: { revalidate: seconds }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  } catch (err) {
    console.warn(`[home] ${path} failed:`, err);
    return null;
  }
}

const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
/** cents → whole dollars, or the fallback when the app did not say */
const dollars = (v: unknown, fallback: number) => (typeof v === "number" && v > 0 ? Math.round(v / 100) : fallback);

export default async function HomePage() {
  const [posters, home, catalog] = await Promise.all([
    json("/api/public/posters", 600),
    json("/api/public/homepage-data", 60),
    json("/learn/catalog", 600),
  ]);

  const data: JoinData = {
    replays: list(posters?.replays), shows: list(posters?.shows), conferences: list(posters?.conferences), events: list(posters?.events), upcoming: list(posters?.upcoming),
    counts: (posters?.counts as JoinData["counts"]) ?? { members: 0, replays: 0, departments: 0 },
    sale: (posters?.sale as JoinData["sale"]) ?? SALE_NONE,
  };

  const prices = (catalog?.prices ?? {}) as Record<string, { month?: number; year?: number }>;
  const full = list<{ key?: string; month?: number }>(catalog?.plans).find((p) => p.key === "full");
  const onlineMonth = dollars(prices.membership?.month, 11), onlineYear = dollars(prices.membership?.year, 111);
  const extras: HomeExtras = {
    upcoming: list<Upcoming>(home?.events),   // the app sends only events still ahead
    prices: {
      onlineMonth, onlineYear, fullMonth: dollars(full?.month, 77),
      allMonth: onlineMonth + dollars(prices.all?.month, 27), allYear: onlineYear + dollars(prices.all?.year, 270),
    },
  };

  const promo = home?.promo as PromoFeed | undefined;
  return (
    <div style={{ background: "#00031C", color: "#fff", minHeight: "100dvh", overflowX: "hidden" }}>
      <PromoBar events={list(home?.events)} feed={promo && Array.isArray(promo.slides) ? promo : null} />
      <MarketingNav />
      <JoinLanding {...data} home={extras} />
    </div>
  );
}
