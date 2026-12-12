// src/app/hi/courses/page.tsx  (moved from /courses 12/12: John: "https://humankind.center/hi/courses - this should be
// the url and where the landing pages sit"; /courses redirects here)
//
// humankind.center/hi/courses: the marketing page for Learn at humankind (John 12/11: "we need to create a marketing page
// for the courses under the humankind.center site - we should offer the Getting started with humankind course for free
// on that page so people can take the course before purchasing - the page should have a purchase list").
//
// HIDDEN until John says so: robots noindex/nofollow, not in sitemap.ts, not linked from the nav, the footer or any page.
//
// The libraries, prices and the free course come from the app (GET /learn/catalog, its features/learn/catalog.ts).
// If the app cannot be reached while the site is being built, the sections it feeds are left out and the rest of the
// page still shows. Any later time the page is made again and the app cannot be read, the last good page stays up
// (getCatalog). While Learn is switched off in the app the page says the courses open soon.
// All the page's words are in the constants below; {tokens} are filled in from the app's data.
// What the page reports to the app's Insights → Pages is in components/landing/courses/courses-tracker.tsx.
import type { Metadata } from "next";
import { MarketingNav } from "@/components/marketing/marketing-nav";
import { HomepageFooter } from "@/components/homepage/HomepageFooter";
import { Reveal } from "@/components/marketing/reveal";
import { FreeCoursePlayer } from "@/components/landing/courses/free-course-player";
import { LibraryPricing, type PricingCopy } from "@/components/landing/courses/library-pricing";
import { fill, money } from "@/components/landing/courses/format";
import { CoursesTracker } from "@/components/landing/courses/courses-tracker";

const APP = (process.env.NEXT_PUBLIC_APP_URL || "https://app.humankind.center").replace(/\/+$/, "");
const GREEN = "#0CB001";

/* ──────────────────────────────── COPY (edit freely) ──────────────────────────────── */

const META = {
  title: "Courses",
  description:
    "Short video courses led by humankind's guides, with guided practices, quizzes and certificates. Start with a free course, no account needed.",
};

const HERO = {
  eyebrow: "Learn at humankind",
  title: "Courses you take at your own pace",
  body:
    "Short video courses led by humankind's guides: Lyra, Maia and Orion. Lessons come with guided practices and quizzes, and a certificate when you finish. Most go at your own pace; a few open a lesson a day.",
  points: ["Short video lessons", "Guided practices", "Quizzes", "A certificate for each course"],
  primary: "Start the free course",
  secondary: "See the libraries",
  coverTag: "Free",
  coverCaption: "Watch it here, no account needed",
  /** shown instead of the two buttons when the app could not be reached */
  fallbackButton: "Open humankind",
};

const FREE = {
  eyebrow: "Start free",
  intro: "Watch the whole course right here, before you buy anything. No account needed.",
  /** {lessons} = number of video lessons, {minutes} = their running time */
  meta: "{lessons} lessons · {minutes} min",
  listTitle: "Lessons",
  nowPlaying: "Lesson",
  next: "Next lesson",
  account: "Make a free account to keep your progress and get the certificate when you finish.",
  accountLink: "Create a free account",
};

const LIBRARIES = {
  eyebrow: "The libraries",
  title: "Choose what to learn next",
  intro: "A library is a set of courses on one subject. Get one library, or get them all.",
  /** shown over the cards while Learn is switched off in the app: nothing can be bought yet */
  soon: "Courses open soon. This is what will be here on the day they do.",
  /** under the cards; links to the "How paying works" block */
  membershipNote: "A library needs a humankind membership.",
  membershipLink: "How paying works",
};

const PRICING: PricingCopy = {
  monthly: "Monthly",
  yearly: "Yearly",
  /** {save} = what a year costs less than twelve months of one library */
  yearlyNote: "Yearly saves {save} a year on a library",
  perMonth: "/ month",
  perYear: "/ year",
  courseOne: "{n} course",
  courseMany: "{n} courses",
  more: "and {n} more",
  button: "Get this library",
  allLabel: "All libraries",
  allBadge: "Every library",
  /** {libraries} = how many libraries, {courses} = e.g. "24 courses" */
  allAbout: "All {libraries} libraries in one plan: {courses}.",
  allButton: "Get all libraries",
  /** {library} = the library's name: what a screen reader hears for each card's button */
  buttonFor: "Get the {library} library",
};

/** tokens: {membershipMonth} {membershipYear} {oneMonth} {oneYear} {exampleTotal} */
const PAYING = {
  eyebrow: "How paying works",
  title: "A library needs a humankind membership",
  items: [
    {
      title: "New, or on the free plan",
      body: "Your first checkout adds Online Access, the humankind membership ({membershipMonth} a month or {membershipYear} a year), to your library, in one checkout.",
    },
    {
      title: "Already paying for a membership",
      body: "You pay only for the library: {oneMonth} a month, or {oneYear} a year.",
    },
    {
      title: "Cancel any time",
      body: "Cancel your membership or your library, either one, any time from Billing in the app.",
    },
  ],
  example:
    "For example, someone new who picks one library, paying monthly, pays {membershipMonth} + {oneMonth} = {exampleTotal} a month. A member already paying for a membership pays {oneMonth}.",
};

const FAQ = {
  eyebrow: "Questions",
  title: "Good to know",
  items: [
    {
      q: "What is a library?",
      a: "A library is a set of courses on one subject, such as Meditation & Breath or Wisdom Traditions. When you get a library, you can take every course in it. All libraries gives you every one of them.",
    },
    {
      q: "Do I need an account to watch the free course?",
      a: "No. Watch it right here on this page. A free account keeps your progress and gives you the certificate when you finish.",
      /** only shown while the free course is on the page */
      freeOnly: true,
    },
    {
      q: "Can I take a course again?",
      a: "Yes. You can start any of your courses over whenever you want to.",
    },
    {
      q: "Do I get a certificate?",
      a: "Yes. Finish a course and its certificate is yours in the app.",
    },
    {
      q: "Do I need to be in a particular place?",
      a: "No. Everything is online, so you can learn from wherever you are.",
    },
    {
      q: "Can I cancel?",
      a: "Yes, any time, from Billing in the app. Your membership and your library can each be cancelled on its own.",
    },
  ],
};

/* ──────────────────────────────── DATA ──────────────────────────────── */

export const metadata: Metadata = {
  title: META.title,
  description: META.description,
  alternates: { canonical: "https://humankind.center/hi/courses" },
  robots: { index: false, follow: false },
};

type Price = { month: number; year: number };
/** the "h" key of a hidden video's player link (Vimeo needs it to play the video on this page) */
const hashOf = (url: string | null | undefined): string | null => {
  const h = typeof url === "string" ? url.match(/[?&]h=([0-9a-f]{6,20})(?:&|$)/)?.[1] : undefined;
  return h ?? null;
};

type Course = { slug: string; title: string; subtitle: string | null; cover: string | null; level: string | null; steps: number; minutes: number };
type Catalog = {
  open: boolean;
  prices: { one: Price; all: Price; membership: Price };
  libraries: Array<{ key: string; label: string; about: string; courses: Course[] }>;
  free: (Course & { description: string | null; lessons: Array<{ title: string; vimeoId: string; embedUrl?: string | null; seconds: number }> }) | null;
};

const isPrice = (p: unknown): p is Price =>
  !!p && typeof (p as Price).month === "number" && typeof (p as Price).year === "number";
const text = (v: unknown): string | null => (typeof v === "string" && v ? v : null);
const count = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);

/** a course as the page draws it, or null for an entry that is not one (so a missing piece never breaks the page) */
function readCourse(c: unknown): Course | null {
  const x = (c ?? {}) as Record<string, unknown>;
  const slug = text(x.slug), title = text(x.title);
  if (!slug || !title) return null;
  return { slug, title, subtitle: text(x.subtitle), cover: /^https:\/\//.test(text(x.cover) ?? "") ? text(x.cover) : null, level: text(x.level), steps: count(x.steps), minutes: count(x.minutes) };
}

/** while the site is being built there is no earlier page to fall back on */
const BUILDING = process.env.NEXT_PHASE === "phase-production-build";

/** The app's list, read with an 8-second limit and checked piece by piece.
 *
 *  When it cannot be read: while the site is being built, null (the page is made without the sections it feeds).
 *  Any later time the error is thrown, and Next keeps showing the last good page and tries again on the next visit
 *  (node_modules/next/dist/docs: incremental static regeneration, "Handling uncaught exceptions"). Before, one
 *  hiccup replaced the page with the stripped one for ten minutes. A free lesson whose player link the app could not
 *  read counts as a hiccup too: the page would show Vimeo's error in its place. */
async function getCatalog(): Promise<Catalog | null> {
  try {
    const res = await fetch(`${APP}/learn/catalog`, { next: { revalidate: 600 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = (await res.json()) as Partial<Catalog> | null;
    if (!data || !data.prices || !isPrice(data.prices.one) || !isPrice(data.prices.all) || !isPrice(data.prices.membership)) {
      throw new Error("unexpected shape");
    }
    const libraries = (Array.isArray(data.libraries) ? data.libraries : [])
      .map((l) => {
        const x = (l ?? {}) as Record<string, unknown>;
        const key = text(x.key), label = text(x.label);
        const courses = (Array.isArray(x.courses) ? x.courses : []).map(readCourse).filter((c): c is Course => !!c);
        return key && label && courses.length ? { key, label, about: text(x.about) ?? "", courses } : null;
      })
      .filter((l): l is Catalog["libraries"][number] => !!l);
    const freeCourse = readCourse(data.free);
    const rawLessons = freeCourse && Array.isArray(data.free?.lessons) ? data.free.lessons : [];
    const lessons = rawLessons
      .map((l) => ({ title: text(l?.title) ?? "", vimeoId: text(l?.vimeoId) ?? "", embedUrl: text(l?.embedUrl), seconds: count(l?.seconds) }))
      .filter((l) => l.title && /^\d+$/.test(l.vimeoId));
    const playable = lessons.filter((l) => l.embedUrl);
    if (playable.length < lessons.length && !BUILDING) throw new Error("a free lesson has no player link yet");
    return {
      open: !!data.open,
      prices: data.prices,
      libraries,
      free: freeCourse ? { ...freeCourse, description: text(data.free?.description), lessons: playable } : null,
    };
  } catch (err) {
    console.warn("[courses] failed to load the catalog from the app:", err);
    if (!BUILDING) throw err;
    return null;
  }
}

/* ──────────────────────────────── STYLE ──────────────────────────────── */

const heading: React.CSSProperties = {
  fontSize: "clamp(1.7rem, 3.8vw, 2.5rem)",
  fontWeight: 800,
  letterSpacing: "-0.02em",
  lineHeight: 1.15,
  color: "#fff",
  margin: "0.6rem 0 0",
};

const body: React.CSSProperties = {
  marginTop: "1rem",
  fontSize: "1.05rem",
  lineHeight: 1.75,
  color: "rgba(255,255,255,0.68)",
};

const ctaBtn: React.CSSProperties = {
  display: "inline-block",
  background: GREEN,
  color: "#fff",
  padding: "0.9rem 2.1rem",
  borderRadius: "99px",
  fontSize: "1rem",
  fontWeight: 700,
  textDecoration: "none",
  boxShadow: "0 0 40px rgba(12,176,1,0.35)",
};

const ghostBtn: React.CSSProperties = {
  display: "inline-block",
  border: "1px solid rgba(255,255,255,0.25)",
  color: "#fff",
  padding: "0.9rem 2.1rem",
  borderRadius: "99px",
  fontSize: "1rem",
  fontWeight: 600,
  textDecoration: "none",
};

const section: React.CSSProperties = {
  padding: "4rem 1.5rem",
  borderTop: "1px solid rgba(255,255,255,0.07)",
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  // Not upper-cased like the site's other eyebrows, so "humankind" stays lowercase.
  return <p className="hk-eyebrow" style={{ color: GREEN, margin: 0, textTransform: "none", letterSpacing: "0.04em", fontSize: "0.85rem" }}>{children}</p>;
}

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="9" cy="9" r="9" fill="rgba(12,176,1,0.16)" />
      <path d="M5 9.3 L7.8 12 L13 6.3" fill="none" stroke={GREEN} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ──────────────────────────────── PAGE ──────────────────────────────── */

export default async function CoursesPage() {
  const data = await getCatalog();
  const free = data?.free && data.free.lessons.length > 0 ? data.free : null;
  const libraries = data?.libraries ?? [];
  const prices = data?.prices ?? null;

  const lessons = free ? free.lessons.filter((l) => typeof l.vimeoId === "string" && /^\d+$/.test(l.vimeoId)) : [];
  const freeMinutes = Math.max(1, Math.round(lessons.reduce((s, l) => s + (l.seconds || 0), 0) / 60));
  const registerUrl = free ? `${APP}/register?redirect=${encodeURIComponent("/learn/" + free.slug)}` : `${APP}/register`;

  const priceVars = prices
    ? {
        membershipMonth: money(prices.membership.month),
        membershipYear: money(prices.membership.year),
        oneMonth: money(prices.one.month),
        oneYear: money(prices.one.year),
        exampleTotal: money(prices.membership.month + prices.one.month),
      }
    : null;

  const showFree = !!free && lessons.length > 0;
  const showLibraries = !!prices && libraries.length > 0;

  return (
    <div style={{ background: "#00031C", color: "#fff", minHeight: "100dvh", overflowX: "hidden" }}>
      <style>{`
        html { scroll-behavior: smooth; }
        .hk-cs-anchor { scroll-margin-top: 80px; }
        .hk-cs-hero { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); gap: 3rem; align-items: center; }
        .hk-cs-hero.hk-cs-solo { grid-template-columns: minmax(0, 1fr); max-width: 760px; }
        .hk-cs-points { list-style: none; margin: 1.5rem 0 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, max-content)); gap: 0.65rem 1.75rem; }
        .hk-cs-points li { display: flex; align-items: center; gap: 0.55rem; font-size: 0.95rem; color: rgba(255,255,255,0.85); }
        .hk-cs-cover { position: relative; display: block; border-radius: 20px; overflow: hidden; border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 24px 80px rgba(0,0,0,0.5), 0 0 60px rgba(12,176,1,0.12); text-decoration: none; color: #fff; }
        .hk-cs-cover img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; }
        .hk-cs-cover-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,3,28,0) 40%, rgba(0,3,28,0.9) 100%); }
        .hk-cs-cover-play { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 68px; height: 68px; border-radius: 50%; background: rgba(12,176,1,0.92); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 40px rgba(12,176,1,0.5); transition: transform 0.2s ease; }
        .hk-cs-cover:hover .hk-cs-cover-play { transform: translate(-50%, -50%) scale(1.06); }
        .hk-cs-cover-text { position: absolute; left: 1.25rem; right: 1.25rem; bottom: 1.1rem; }
        .hk-cs-tag { display: inline-block; background: ${GREEN}; color: #fff; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; padding: 0.25rem 0.7rem; border-radius: 99px; }
        .hk-cs-pay { margin-top: 2.25rem; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.1rem; }
        .hk-cs-pay > div > div { height: 100%; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); border-radius: 18px; padding: 1.5rem 1.4rem; }
        .hk-cs-pay h3 { margin: 0.9rem 0 0; font-size: 1.05rem; font-weight: 700; color: #fff; }
        .hk-cs-pay p { margin: 0.5rem 0 0; font-size: 0.94rem; line-height: 1.65; color: rgba(255,255,255,0.66); }
        .hk-cs-num { width: 30px; height: 30px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: rgba(12,176,1,0.14); color: ${GREEN}; font-size: 0.85rem; font-weight: 800; }
        .hk-cs-faq details { border-bottom: 1px solid rgba(255,255,255,0.09); }
        .hk-cs-faq summary { list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.2rem 0; font-size: 1.05rem; font-weight: 700; color: #fff; }
        .hk-cs-faq summary::-webkit-details-marker { display: none; }
        .hk-cs-faq .hk-cs-chev { flex-shrink: 0; transition: transform 0.2s ease; color: rgba(255,255,255,0.55); }
        .hk-cs-faq details[open] .hk-cs-chev { transform: rotate(180deg); }
        .hk-cs-faq details p { margin: 0 0 1.25rem; font-size: 0.98rem; line-height: 1.75; color: rgba(255,255,255,0.66); max-width: 64ch; }
        @media (max-width: 900px) {
          .hk-cs-hero { grid-template-columns: minmax(0, 1fr); gap: 2.25rem; }
          .hk-cs-pay { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 520px) {
          .hk-cs-points { grid-template-columns: minmax(0, 1fr); }
        }
      `}</style>

      <MarketingNav />
      <CoursesTracker app={APP} open={!!data?.open} />

      {/* ── 1. Hero ── */}
      <section style={{ padding: "4.5rem 1.5rem 4rem", background: "radial-gradient(ellipse 80% 60% at 20% 0%, rgba(12,176,1,0.12), transparent 70%)" }}>
        <div className={`hk-cs-hero${showFree && free?.cover ? "" : " hk-cs-solo"}`} style={{ maxWidth: "1150px", margin: "0 auto" }}>
          <Reveal direction="right">
            <Eyebrow>{HERO.eyebrow}</Eyebrow>
            <h1 style={{ ...heading, fontSize: "clamp(2.3rem, 5.2vw, 3.6rem)", letterSpacing: "-0.03em", lineHeight: 1.05, marginTop: "0.75rem" }}>
              {HERO.title}
            </h1>
            <p style={{ ...body, fontSize: "1.12rem", maxWidth: "580px" }}>{HERO.body}</p>
            <ul className="hk-cs-points">
              {HERO.points.map((p) => (
                <li key={p}>
                  <Check />
                  {p}
                </li>
              ))}
            </ul>
            <div style={{ marginTop: "2rem", display: "flex", gap: "0.9rem", flexWrap: "wrap" }}>
              {showFree ? <a href="#start-free" style={ctaBtn} data-hk-event="landing.cta_click" data-hk-action="start_free_course" data-hk-where="hero">{HERO.primary}</a> : null}
              {showLibraries ? <a href="#libraries" style={showFree ? ghostBtn : ctaBtn} data-hk-event="landing.cta_click" data-hk-action="see_libraries" data-hk-where="hero">{HERO.secondary}</a> : null}
              {!showFree && !showLibraries ? <a href={APP} style={ctaBtn}>{HERO.fallbackButton}</a> : null}
            </div>
          </Reveal>

          {showFree && free?.cover ? (
            <Reveal direction="left" delay={120}>
              <a href="#start-free" className="hk-cs-cover" aria-label={`${HERO.primary}: ${free.title}`} data-hk-event="landing.cta_click" data-hk-action="start_free_course" data-hk-where="cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={free.cover} alt="" />
                <span className="hk-cs-cover-shade" />
                <span className="hk-cs-cover-play" aria-hidden="true">
                  <svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 1.5 L20.5 13 L2 24.5 Z" fill="#fff" /></svg>
                </span>
                <span className="hk-cs-cover-text">
                  <span className="hk-cs-tag">{HERO.coverTag}</span>
                  <span style={{ display: "block", marginTop: "0.2rem", fontSize: "0.88rem", color: "rgba(255,255,255,0.7)" }}>{HERO.coverCaption}</span>
                </span>
              </a>
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* ── 2. Start free: the free course, playable on the page ── */}
      {showFree && free ? (
        <section id="start-free" className="hk-cs-anchor" style={section}>
          <div style={{ maxWidth: "1150px", margin: "0 auto" }}>
            <Reveal direction="up">
              <Eyebrow>{FREE.eyebrow}</Eyebrow>
              <h2 style={heading}>{free.title}</h2>
              {free.subtitle ? <p style={{ ...body, marginTop: "0.6rem", color: "rgba(255,255,255,0.8)", maxWidth: "720px" }}>{free.subtitle}</p> : null}
              <p style={{ ...body, marginTop: "0.6rem", maxWidth: "720px" }}>
                {FREE.intro}{" "}
                <span style={{ color: "rgba(255,255,255,0.45)", whiteSpace: "nowrap" }}>
                  {fill(FREE.meta, { lessons: lessons.length, minutes: freeMinutes })}
                </span>
              </p>
              {free.description ? (
                <p style={{ ...body, marginTop: "0.6rem", fontSize: "0.98rem", maxWidth: "720px", color: "rgba(255,255,255,0.58)", whiteSpace: "pre-line" }}>
                  {free.description}
                </p>
              ) : null}
            </Reveal>
            <Reveal direction="zoom" delay={100} style={{ marginTop: "2rem" }}>
              <FreeCoursePlayer
                lessons={lessons.map((l) => ({ title: l.title, vimeoId: l.vimeoId, hash: hashOf(l.embedUrl), seconds: l.seconds }))}
                listTitle={FREE.listTitle}
                nowPlayingLabel={FREE.nowPlaying}
                nextLabel={FREE.next}
              />
            </Reveal>
            <Reveal direction="up">
              <div style={{ marginTop: "1.75rem", padding: "1.1rem 1.4rem", borderRadius: "16px", border: "1px solid rgba(12,176,1,0.3)", background: "rgba(12,176,1,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.9rem 1.5rem", flexWrap: "wrap" }}>
                <p style={{ margin: 0, fontSize: "0.98rem", lineHeight: 1.6, color: "rgba(255,255,255,0.85)" }}>{FREE.account}</p>
                <a href={registerUrl} style={{ ...ctaBtn, padding: "0.7rem 1.6rem", fontSize: "0.95rem", boxShadow: "none" }} data-hk-event="landing.start" data-hk-where="free_course">{FREE.accountLink}</a>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ── 3. The libraries: the purchase list ── */}
      {showLibraries && prices ? (
        <section id="libraries" className="hk-cs-anchor" style={section}>
          <div style={{ maxWidth: "1150px", margin: "0 auto" }}>
            <Reveal direction="up">
              <div style={{ textAlign: "center", maxWidth: "640px", margin: "0 auto 2rem" }}>
                <Eyebrow>{LIBRARIES.eyebrow}</Eyebrow>
                <h2 style={heading}>{LIBRARIES.title}</h2>
                <p style={body}>{LIBRARIES.intro}</p>
                {data && !data.open ? (
                  <p role="status" style={{ margin: "1.1rem auto 0", padding: "0.7rem 1.1rem", borderRadius: "12px", border: "1px solid rgba(12,176,1,0.35)", background: "rgba(12,176,1,0.07)", fontSize: "0.95rem", color: "rgba(255,255,255,0.88)" }}>
                    {LIBRARIES.soon}
                  </p>
                ) : null}
              </div>
            </Reveal>
            <Reveal direction="up" delay={80}>
              <LibraryPricing
                app={APP}
                prices={{ one: prices.one, all: prices.all }}
                libraries={libraries.map((l) => ({
                  key: l.key,
                  label: l.label,
                  about: l.about,
                  courses: l.courses.map((c) => ({ slug: c.slug, title: c.title, cover: c.cover })),
                }))}
                copy={PRICING}
              />
            </Reveal>
            <p style={{ marginTop: "1.5rem", textAlign: "center", fontSize: "0.92rem", color: "rgba(255,255,255,0.55)" }}>
              {LIBRARIES.membershipNote}{" "}
              <a href="#paying" style={{ color: GREEN, fontWeight: 700, textDecoration: "none" }}>{LIBRARIES.membershipLink} →</a>
            </p>
          </div>
        </section>
      ) : null}

      {/* ── 4. How paying works ── */}
      {priceVars ? (
        <section id="paying" className="hk-cs-anchor" style={section}>
          <div style={{ maxWidth: "1050px", margin: "0 auto" }}>
            <Reveal direction="up">
              <Eyebrow>{PAYING.eyebrow}</Eyebrow>
              <h2 style={heading}>{PAYING.title}</h2>
            </Reveal>
            <div className="hk-cs-pay">
              {PAYING.items.map((item, i) => (
                <Reveal key={item.title} direction="up" delay={i * 90}>
                  <div>
                    <span className="hk-cs-num">{i + 1}</span>
                    <h3>{item.title}</h3>
                    <p>{fill(item.body, priceVars)}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal direction="up">
              <p style={{ ...body, marginTop: "1.5rem", fontSize: "0.96rem", color: "rgba(255,255,255,0.55)" }}>{fill(PAYING.example, priceVars)}</p>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ── 5. FAQ ── */}
      <section id="faq" className="hk-cs-anchor" style={{ ...section, paddingBottom: "5rem" }}>
        <div style={{ maxWidth: "820px", margin: "0 auto" }}>
          <Reveal direction="up">
            <Eyebrow>{FAQ.eyebrow}</Eyebrow>
            <h2 style={heading}>{FAQ.title}</h2>
          </Reveal>
          <Reveal direction="up" delay={80}>
            <div className="hk-cs-faq" style={{ marginTop: "1.5rem", borderTop: "1px solid rgba(255,255,255,0.09)" }}>
              {FAQ.items.filter((item) => showFree || !("freeOnly" in item)).map((item) => (
                <details key={item.q}>
                  <summary>
                    {item.q}
                    <svg className="hk-cs-chev" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                      <path d="M4.5 7 L9 11.5 L13.5 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <HomepageFooter />
    </div>
  );
}
