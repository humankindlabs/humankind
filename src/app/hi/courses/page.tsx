// src/app/hi/courses/page.tsx  (moved from /courses 12/12: John: "https://humankind.center/hi/courses - this should be
// the url and where the landing pages sit"; /courses redirects here)
//
// humankind.center/hi/courses: the marketing page for Learn at humankind (John 12/11: "we need to create a marketing page
// for the courses under the humankind.center site - we should offer the Getting started with humankind course for free
// on that page so people can take the course before purchasing - the page should have a purchase list").
//
// PUBLIC since 12/16 (John: "I think we are ready to open the courses"; "Yes, make it public"): indexed, in sitemap.ts,
// linked from the site's nav and footer as Courses.
//
// The free course is shown here the way the app shows a course (John 12/12: "we should be offering the full Getting
// started course on this page and use our layout"; its cover, what it is, its stages and lessons), and its lessons
// play in the app, with no account ("when they start the course it will go to a playing page"). Until 12/12 its
// videos were embedded on this page, beside an offer of a free account; a free account opens no course, so the
// offer is gone (John: "Why would we offer a free account on the course page when you can't access the courses with
// a free account").
//
// The page, top to bottom (John 12/12: "(Start a Course) - drop to Getting started with humankind"; "(Get Started
// Today) - package area so they can just purchase right away"; "the selection tool that we are creating should be
// directly on the landing page in case they want to just get started"):
//   1. the header, with those two buttons
//   2. the Getting started course, built into the page as the app shows a course; its lessons play in the app
//   3. the libraries, one large panel each, taken one after another as the page is scrolled: what the library is
//      for, and every course in it as its picture alone, which carries its title and its guide (John 12/12: "remove the bottom text and just show the thumbnail"; and, of mindvalley.com: "see how
//      mindvalley goes through each cat. while you are scrolling down - we should do that - please update our each
//      course view"; components/landing/courses/sticky-stack.tsx). A picture grows in its place when it is rolled
//      over, moving as peacocktv.com's does, and a course the app gives a preview for plays its intro there
//      (John 12/14; components/landing/courses/course-shelf.tsx)
//   4. the picker: the membership, the libraries (one or more, or all), the total, and on to the app's confirm step
//      (components/landing/courses/course-picker.tsx)
//   5. how paying works, and the questions
// Who it is written for: people who already look for courses on meditation, consciousness and their own growth
// (John: "https://www.mindvalley.com/ - review this page - don't copy but these are going to be the type of people
// we want to attract").
//
// The libraries, memberships, prices and the free course come from the app (GET /learn/catalog, its features/learn/catalog.ts).
// If the app cannot be reached while the site is being built, the sections it feeds are left out and the rest of the
// page still shows. Any later time the page is made again and the app cannot be read, the last good page stays up
// (getCatalog). While Learn is switched off in the app the page says the courses open soon.
// All the page's words are in the constants below; {tokens} are filled in from the app's data.
// What the page reports to the app's Insights → Pages is in components/landing/courses/courses-tracker.tsx.
import type { Metadata } from "next";
import { MarketingNav } from "@/components/marketing/marketing-nav";
import { HomepageFooter } from "@/components/homepage/HomepageFooter";
import { Reveal } from "@/components/marketing/reveal";
import { CoursePicker, PickLibrary, type PickerCopy, type PickerPlan } from "@/components/landing/courses/course-picker";
import { fill, money } from "@/components/landing/courses/format";
import { CoursesTracker } from "@/components/landing/courses/courses-tracker";
import { StickyStack } from "@/components/landing/courses/sticky-stack";
import { CourseShelf } from "@/components/landing/courses/course-shelf";

const APP = (process.env.NEXT_PUBLIC_APP_URL || "https://app.humankind.center").replace(/\/+$/, "");
const GREEN = "#0CB001";

/* ──────────────────────────────── COPY (edit freely) ──────────────────────────────── */

/* `share`: what a link to this page shows in a chat or a post (John 12/15, with a picture of the link in a chat, where
   the card had taken the first course's cover for want of a picture of the page's own: "we need to update the page
   thumbnail for the course hi page", "and the meta info"). The picture is drawn by C:/tmp/ret/courses/og_courses.py. */
const META = {
  title: "Courses",
  description:
    "Meditation, consciousness, the wisdom traditions, self development and more: short video courses led by humankind's guides, with guided practices, quizzes and certificates. Start with a free course, no account needed.",
  share: {
    title: "Learn at humankind: grow at your own pace, one short lesson at a time",
    description:
      "Short video courses in meditation, consciousness, the wisdom traditions and self development, led by humankind's guides. Start with a free course, no account needed.",
    image: { url: "/images/og-courses.jpg", width: 1200, height: 630, alt: "Learn at humankind: grow at your own pace, one short lesson at a time" },
  },
};

const HERO = {
  eyebrow: "Learn at humankind",
  title: "Grow at your own pace, one short lesson at a time",
  body:
    "Meditation, consciousness, the wisdom traditions, self development and more. Short video courses led by humankind's guides, Lyra, Maia and Orion, with guided practices to try as you go.",
  /** added to the body while the free course is on the page */
  bodyFree: "Start with a full course, free.",
  points: ["Short video lessons", "Guided practices", "Quizzes", "A certificate for each course"],
  /** John 12/12: goes down to the Getting started course */
  primary: "Start a Course",
  /** John 12/12: goes down to the picker */
  secondary: "Get Started Today",
  coverTag: "Free",
  coverCaption: "No account needed",
  /** shown instead of the two buttons when the app could not be reached */
  fallbackButton: "Open humankind",
};

const FREE = {
  eyebrow: "Start free",
  /** said above the course (John 12/15, with a picture of the course on the page: "right above this I want it to be
   *  clear that people can take this course for free - letting them get an example of how our system works and the
   *  instructors sounds") */
  title: "Take a full course, free",
  intro:
    "See how courses at humankind work, and hear how our guides teach, before you choose anything. This one is yours from the first lesson to the last, with no account and nothing to pay.",
  /** {teacher} = the course's guides, as the app names them */
  withTeacher: "With {teacher}",
  /** {n} = number of video lessons */
  lessonOne: "{n} lesson",
  lessonMany: "{n} lessons",
  /** {minutes} = their running time */
  about: "About {minutes} min",
  freeTag: "Free for everyone",
  start: "Start the course",
  noAccount: "The whole course, no account needed.",
};

const LIBRARIES = {
  eyebrow: "The libraries",
  title: "Choose what to learn next",
  intro: "A library is a set of courses on one subject. Take one library, a few, or all of them.",
  courseOne: "{n} course",
  courseMany: "{n} courses",
  /** the small word under a library's name on its banner */
  bannerWord: "Library",
  /** {price} = one library's monthly price */
  price: "{price} a month",
  /** each card's button: ticks the library in the picker below and goes there (a screen reader hears the library's
   *  name after it) */
  choose: "Choose this library",
  /** a library's courses are shown a page at a time (six on a phone, twelve on a wide screen): what a screen reader hears for the two buttons under them
   *  ({library} = its name) */
  shelf: {
    earlier: "Earlier courses in {library}", more: "More courses in {library}",
    /** on a course's picture once it has grown: its preview's sound */
    soundOn: "Turn the sound on", soundOff: "Turn the sound off",
  },
};

/** What each library's panel says, by the library's key in the app (a library not listed here shows its name, the
 *  app's line about it and its courses). `hue` colours its banner and panel. `note` is a line that must stay with it:
 *  the money courses keep "not financial advice". */
const LIBRARY_COPY: Record<string, { hue: number; head: string; points: string[]; note?: string }> = {
  "meditation-breath": {
    hue: 172,
    head: "A practice you can keep",
    points: ["Learn to sit, breathe and settle, one step at a time", "Build a daily practice that fits your life", "Go further with breath, energy and Reiki"],
  },
  consciousness: {
    hue: 222,
    head: "Understand your own awareness",
    points: ["See how attention and awareness work", "Work with your dreams, and wake up inside them", "Bring more awareness into ordinary days"],
  },
  "higher-self": {
    hue: 268,
    head: "Listen within",
    points: ["Ground yourself and hear your own guidance", "Get to know the chakras, the seven and beyond", "Explore intuition and channeling, with care"],
  },
  "self-development": {
    hue: 128,
    head: "Grow on purpose",
    points: ["Know yourself, and what you are here for", "Turn your inner critic into an ally", "Build kinder habits, a clearer mind and better relationships"],
  },
  "wisdom-traditions": {
    hue: 34,
    head: "Old teachings for life now",
    points: ["Read the Tao Te Ching and the Bhagavad Gita, chapter by chapter", "Meet Zen, the Sufi path and Marcus Aurelius in plain words", "Take one idea at a time into your day"],
  },
  "money-wallet": {
    hue: 190,
    head: "Money and crypto, in plain words",
    points: ["Understand crypto, wallets and holding your own keys", "Use your humankind wallet with confidence", "Know what to watch for, and stay safe"],
    note: "Education only, not financial advice.",
  },
  sovereignty: {
    hue: 208,
    head: "Know your standing",
    points: ["What status and standing are, as the law and the courts have them", "Every step shown with its sources"],
    note: "Education only, not legal advice.",
  },
};

const PICKER_HEAD = {
  eyebrow: "Get started today",
  title: "Pick a plan and start learning",
  intro: "Each plan includes the humankind membership your courses need. Pay by the year or the month, and cancel any time.",
};

const PICKER: PickerCopy = {
  monthly: "Monthly",
  yearly: "Yearly",
  /** {months} = how many months a library's year comes to less than twelve */
  yearlyNote: "Yearly: {months} months free on each library",
  perMonth: "/ month",
  perYear: "/ year",
  membershipStep: "1. Your membership",
  membershipHint: "A library needs a humankind membership.",
  memberNote: "Already a member? Carry on. When you sign in on the next step we see your membership, and you pay only for your libraries.",
  memberHint: "You are signed in.",
  memberTitle: "You are a member already",
  memberText: "Your membership is in place. You pay only for the libraries you pick.",
  monthlyOnly: "monthly only",
  librariesStep: "2. Your libraries",
  librariesHint: "Tick one or more.",
  courseOne: "{n} course",
  courseMany: "{n} courses",
  included: "Included",
  includedIn: "in All libraries",
  allLabel: "All libraries",
  /** over the All libraries block */
  allOr: "Or take everything",
  /** {libraries} = how many libraries */
  allTitle: "Get all {libraries} libraries",
  allSub: "Every library, every course, one price",
  /** the small marks under it; {libraries}, and {courses} = e.g. "46 courses" */
  allChips: ["{courses}", "Every new course included"],
  /** {libraries} for the price of {n} single ones */
  allFor: "{libraries} libraries for the price of {n}",
  /** one short of All libraries; {n} = how many single ones cost what All libraries does */
  allNext: "Pick one more and you get All libraries: every library is yours.",
  /** enough single ones ticked; {price} = All libraries' price with its period */
  allReached: "With {n} libraries picked you get All libraries: every library is yours, {price}.",
  summaryTitle: "Your plan",
  /** {plan} = the membership's name */
  membershipLine: "{plan} membership",
  nothing: "Pick a library to continue.",
  totalMember: "with the membership you already pay for",
  button: "Continue",
  after: "Next you sign in or make your account, then confirm and pay. Your membership and your libraries show on your statement as separate lines.",
  /** shown over the picker while Learn is switched off in the app: nothing can be bought yet */
  soon: "Courses open soon. This is a look at what is coming.",
  quick: {
    oneTitle: "One library",
    allTitle: "All libraries",
    fullTitle: "Full + all libraries",
    popular: "Most popular",
    oneSum: "Online Access {membership} + one library {libraries}",
    allSum: "Online Access {membership} + all libraries {libraries}",
    fullSum: "Full Membership {membership} + all libraries {libraries}",
    memberSum: "Your membership is in place: you pay {libraries} for the libraries",
    oneFeatures: ["Every course in the library you pick", "Every livestream and the full replay library", "A certificate for each course"],
    allFeatures: ["All {libraries} libraries, {courses}", "Every new course included", "Every livestream and the full replay library"],
    fullFeatures: ["Everything in All libraries", "In-person events at humankind", "A vote in how the community is run"],
    which: "Which library?",
    button: "Start",
    own: "Or build your own plan",
    ownClose: "Hide build your own",
    lock: "Join by December 31 and keep today's price for as long as you keep your library.",
  },
};

/** tokens: {membershipMonth} {membershipYear} {oneMonth} {oneYear} {exampleTotal} */
const PAYING = {
  eyebrow: "How paying works",
  title: "A library needs a humankind membership",
  items: [
    {
      title: "New, or on the free plan",
      body: "You start a humankind membership (Online Access is {membershipMonth} a month or {membershipYear} a year) and add your libraries to it, on one page.",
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
      a: "No. Start it from this page and it plays in the humankind app, with no account. The whole course is free.",
      /** only shown while the free course is on the page */
      freeOnly: true,
    },
    {
      q: "Can I take a course again?",
      a: "Yes. You can start any of your courses over whenever you want to.",
    },
    {
      q: "Do I get a certificate?",
      a: "Yes. Finish a course from the libraries and its certificate is yours in the app. The free course has no certificate.",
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
  openGraph: {
    type: "website",
    title: META.share.title,
    description: META.share.description,
    url: "https://humankind.center/hi/courses",
    siteName: "humankind",
    images: [META.share.image],
  },
  twitter: { card: "summary_large_image", title: META.share.title, description: META.share.description, images: [META.share.image.url] },
};

type Price = { month: number; year: number };
/** a lesson's length as the app's course page writes it: 64 -> "1:04" */
const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;

/** `preview`: the address of a small copy of the course's intro, for the courses that have one */
type Course = { slug: string; title: string; subtitle: string | null; cover: string | null; level: string | null; teacher: string | null; steps: number; minutes: number; preview: string | null };
type Catalog = {
  open: boolean;
  prices: { one: Price; all: Price; membership: Price };
  /** the paid memberships, for the picker; `year` is null where a plan has no yearly price */
  plans: PickerPlan[];
  libraries: Array<{ key: string; label: string; about: string; courses: Course[] }>;
  /** the free course as the app's course page shows it: `startPath` and each lesson's `path` are addresses in the app */
  free: (Course & {
    description: string | null; teacher: string | null; startPath: string;
    stages: Array<{ title: string; summary: string | null; lessons: Array<{ title: string; seconds: number; path: string }> }>;
  }) | null;
};
/** A course's preview file, as a whole address, and nothing else: a file in the app's public storage folder for
 *  them (learn-previews), where they are kept now that every course is getting an intro (12/14). */
const previewUrl = (v: unknown): string | null =>
  typeof v === "string" && /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/learn-previews\/[a-z0-9-]+\.mp4$/.test(v) ? v : null;
/** an address inside the app's Learn, and nothing else (it is joined to the app's own address) */
const learnPath = (v: unknown): string | null => (typeof v === "string" && /^\/learn\/[A-Za-z0-9/_-]+$/.test(v) ? v : null);

const isPrice = (p: unknown): p is Price =>
  !!p && typeof (p as Price).month === "number" && typeof (p as Price).year === "number";
const text = (v: unknown): string | null => (typeof v === "string" && v ? v : null);
const count = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);

/** a course as the page draws it, or null for an entry that is not one (so a missing piece never breaks the page) */
function readCourse(c: unknown): Course | null {
  const x = (c ?? {}) as Record<string, unknown>;
  const slug = text(x.slug), title = text(x.title);
  if (!slug || !title) return null;
  return { slug, title, subtitle: text(x.subtitle), cover: /^https:\/\//.test(text(x.cover) ?? "") ? text(x.cover) : null, level: text(x.level), teacher: text(x.teacher), steps: count(x.steps), minutes: count(x.minutes), preview: previewUrl(x.preview) };
}

/** while the site is being built there is no earlier page to fall back on */
const BUILDING = process.env.NEXT_PHASE === "phase-production-build";

/** The app's list, read with an 8-second limit and checked piece by piece.
 *
 *  When it cannot be read: while the site is being built, null (the page is made without the sections it feeds).
 *  Any later time the error is thrown, and Next keeps showing the last good page and tries again on the next visit
 *  (node_modules/next/dist/docs: incremental static regeneration, "Handling uncaught exceptions"). Before, one
 *  hiccup replaced the page with the stripped one for ten minutes. */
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
    // the memberships the picker offers; a copy of the app from before it sent them still has Online Access's price
    const cents = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);
    const plans = (Array.isArray(data.plans) ? data.plans : [])
      .map((p): PickerPlan | null => {
        const x = (p ?? {}) as Record<string, unknown>;
        const key = x.key === "online" || x.key === "full" ? x.key : null;
        const title = text(x.title), month = cents(x.month), year = cents(x.year);
        if (!key || !title || (month == null && year == null)) return null;
        const features = (Array.isArray(x.features) ? x.features : []).filter((f): f is string => typeof f === "string" && !!f).slice(0, 4);
        return { key, title, tagline: text(x.tagline) ?? "", features, month, year };
      })
      .filter((p): p is PickerPlan => !!p);
    if (!plans.length) plans.push({ key: "online", title: "Online Access", tagline: "", features: [], month: data.prices.membership.month, year: data.prices.membership.year });
    const freeCourse = readCourse(data.free);
    const stages = (freeCourse && Array.isArray(data.free?.stages) ? data.free.stages : [])
      .map((st) => {
        const x = (st ?? {}) as Record<string, unknown>;
        const lessons = (Array.isArray(x.lessons) ? x.lessons : [])
          .map((l) => {
            const y = (l ?? {}) as Record<string, unknown>;
            const title = text(y.title), path = learnPath(y.path);
            return title && path ? { title, seconds: count(y.seconds), path } : null;
          })
          .filter((l): l is { title: string; seconds: number; path: string } => !!l);
        return lessons.length ? { title: text(x.title) ?? "", summary: text(x.summary), lessons } : null;
      })
      .filter((st): st is NonNullable<Catalog["free"]>["stages"][number] => !!st);
    // a course with no lesson to start is not shown (the app sends the first lesson's address with it)
    const startPath = learnPath(data.free?.startPath) ?? stages[0]?.lessons[0]?.path ?? null;
    return {
      open: !!data.open,
      prices: data.prices,
      plans,
      libraries,
      free: freeCourse && startPath && stages.length
        ? { ...freeCourse, description: text(data.free?.description), teacher: text(data.free?.teacher), startPath, stages }
        : null,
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
  const free = data?.free ?? null;
  const libraries = data?.libraries ?? [];
  const prices = data?.prices ?? null;

  const lessons = free ? free.stages.flatMap((st) => st.lessons) : [];
  const lessonCount = lessons.length;
  const freeMinutes = Math.max(1, Math.round(lessons.reduce((s, l) => s + (l.seconds || 0), 0) / 60));

  const priceVars = prices
    ? {
        membershipMonth: money(prices.membership.month),
        membershipYear: money(prices.membership.year),
        oneMonth: money(prices.one.month),
        oneYear: money(prices.one.year),
        exampleTotal: money(prices.membership.month + prices.one.month),
      }
    : null;

  const showFree = !!free && lessonCount > 0;
  const showLibraries = !!prices && libraries.length > 0;

  return (
    <div style={{ background: "#00031C", color: "#fff", minHeight: "100dvh", overflowX: "clip" }}>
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
        .hk-cs-course { margin-top: 1.25rem; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 2rem; align-items: center; }
        .hk-cs-course-cover { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 16px; border: 1px solid rgba(255,255,255,0.12); }
        .hk-cs-facts { list-style: none; margin: 1rem 0 0; padding: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem 1.1rem; font-size: 0.9rem; color: rgba(255,255,255,0.6); }
        .hk-cs-fact-tag { padding: 0.2rem 0.65rem; border-radius: 99px; background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.85); font-size: 0.75rem; font-weight: 700; }
        .hk-cs-fact-free { background: rgba(12,176,1,0.16); color: #7CE676; }
        .hk-cs-stages { margin-top: 2.25rem; display: grid; gap: 1.75rem; }
        .hk-cs-stage { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 1rem; align-items: start; }
        .hk-cs-stage-title { margin: 0.15rem 0 0; font-size: 1.15rem; font-weight: 700; color: #fff; }
        .hk-cs-stage-text { margin: 0.35rem 0 0; font-size: 0.94rem; line-height: 1.6; color: rgba(255,255,255,0.6); }
        .hk-cs-lessons { list-style: none; margin: 0.9rem 0 0; padding: 0; border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; overflow: hidden; }
        .hk-cs-lessons li + li { border-top: 1px solid rgba(255,255,255,0.07); }
        .hk-cs-lessons a { display: flex; align-items: center; gap: 0.8rem; padding: 0.8rem 1rem; color: #fff; text-decoration: none; font-size: 0.96rem; }
        .hk-cs-lessons a:hover { background: rgba(255,255,255,0.05); }
        .hk-cs-lessons a:focus-visible { outline: 2px solid #5ab8ff; outline-offset: -2px; }
        .hk-cs-lessons strong { font-weight: 600; min-width: 0; flex: 1; }
        .hk-cs-lesson-play { flex-shrink: 0; width: 26px; height: 26px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,0.45); display: inline-flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.85); padding-left: 2px; }
        .hk-cs-lesson-time { flex-shrink: 0; font-size: 0.85rem; color: rgba(255,255,255,0.5); font-variant-numeric: tabular-nums; }
        .hk-cs-stack { margin-top: 2.5rem; display: grid; gap: 1.5rem; }
        .hk-cs-panel { --h: 128; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 2.25rem; padding: 1.75rem; border-radius: 26px; border: 1px solid hsl(var(--h) 45% 32% / 0.55); background: linear-gradient(160deg, hsl(var(--h) 46% 13%), hsl(var(--h) 50% 7%)); box-shadow: 0 -18px 50px rgba(0,3,28,0.55); }
        .hk-cs-banner { position: relative; overflow: hidden; aspect-ratio: 16 / 9; border-radius: 18px; display: flex; flex-direction: column; justify-content: flex-end; padding: 1.4rem 1.5rem; background: radial-gradient(circle at 82% 28%, hsl(var(--h) 90% 72% / 0.85), transparent 46%), radial-gradient(circle at 60% 85%, hsl(calc(var(--h) + 40) 80% 55% / 0.5), transparent 55%), linear-gradient(135deg, hsl(var(--h) 72% 38%), hsl(calc(var(--h) + 24) 64% 16%)); }
        .hk-cs-banner::after { content: ""; position: absolute; right: 9%; top: 14%; width: 34%; aspect-ratio: 1; border-radius: 50%; border: 2px solid rgba(255,255,255,0.55); box-shadow: 0 0 40px hsl(var(--h) 90% 75% / 0.6), inset 0 0 30px rgba(255,255,255,0.25); }
        .hk-cs-banner strong { position: relative; z-index: 1; font-size: clamp(1.5rem, 2.6vw, 2.1rem); font-weight: 500; line-height: 1.12; letter-spacing: -0.01em; color: #fff; max-width: 62%; text-shadow: 0 2px 18px rgba(0,3,28,0.45); }
        .hk-cs-banner span { position: relative; z-index: 1; margin-top: 0.45rem; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.42em; text-transform: uppercase; color: rgba(255,255,255,0.85); }
        .hk-cs-panel-label { margin: 1.4rem 0 0; font-size: 0.82rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: hsl(var(--h) 85% 76%); }
        .hk-cs-panel h3 { margin: 0.35rem 0 0; font-size: clamp(1.45rem, 2.4vw, 1.9rem); font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; color: #fff; }
        .hk-cs-panel-about { margin: 0.7rem 0 0; font-size: 1rem; line-height: 1.6; color: rgba(255,255,255,0.74); }
        .hk-cs-panel-points { list-style: none; margin: 1rem 0 0; padding: 0; display: grid; gap: 0.55rem; }
        .hk-cs-panel-points li { display: flex; gap: 0.6rem; font-size: 0.98rem; line-height: 1.45; color: rgba(255,255,255,0.9); }
        .hk-cs-panel-points svg { flex-shrink: 0; margin-top: 0.2rem; color: hsl(var(--h) 85% 76%); }
        .hk-cs-panel-note { margin: 0.9rem 0 0; font-size: 0.84rem; color: rgba(255,255,255,0.55); }
        .hk-cs-panel-buy { margin-top: 1.4rem; display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .hk-cs-panel-buy span { font-size: 0.92rem; color: rgba(255,255,255,0.6); }
        .hk-cs-lib-btn { display: inline-block; text-align: center; background: #fff; color: #00031C; padding: 0.75rem 1.6rem; border-radius: 99px; font-size: 0.95rem; font-weight: 700; text-decoration: none; }
        .hk-cs-lib-btn:hover { background: rgba(255,255,255,0.88); }
        .hk-cs-lib-btn:focus-visible { outline: 2px solid #5ab8ff; outline-offset: 2px; }
        .hk-cs-shelf-box { position: relative; min-width: 0; isolation: isolate; }
        .hk-cs-shelf-strip { position: relative; display: flex; align-items: flex-start; gap: 1rem; overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain; scrollbar-width: none; }
        .hk-cs-shelf-strip::-webkit-scrollbar { display: none; }
        /* a page of the strip is twelve courses on a wide screen (two sixes, one above the other) and six on a phone
           (below: the twelve gives way to its sixes) */
        .hk-cs-shelf-page { flex: 0 0 100%; min-width: 0; scroll-snap-align: start; display: grid; gap: 1rem; align-content: start; }
        .hk-cs-shelf { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; align-content: start; }
        @media (min-width: 901px) { .hk-cs-shelf-nav[data-wide="false"] { display: none; } }
        .hk-cs-shelf-nav { margin-top: 1.25rem; display: flex; justify-content: center; gap: 0.75rem; }
        .hk-cs-shelf-nav button { width: 42px; height: 42px; border-radius: 50%; border: 0; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; background: #fff; color: #00031C; transition: opacity 0.15s ease, transform 0.15s ease; }
        .hk-cs-shelf-nav button:hover:not(:disabled) { transform: scale(1.06); }
        .hk-cs-shelf-nav button:disabled { cursor: default; opacity: 0.35; }
        .hk-cs-shelf-nav button:focus-visible { outline: 2px solid #5ab8ff; outline-offset: 3px; }
        .hk-cs-shelf li { min-width: 0; text-align: center; }
        /* a course's picture, grown in its place over its neighbours when the pointer rests on it (course-shelf.tsx).
           It is added small, on the small one (--from, and the point it grows from), and marked open. The timing is
           peacocktv.com's: 0.35 s ease to grow; on the way back a 0.4 s hold, then 0.35 s. */
        .hk-cs-zoom { position: absolute; aspect-ratio: 16 / 9; will-change: transform; transform: scale(var(--from, 0.5), var(--from-y, var(--from, 0.5))); transition: transform 0.35s ease 0.4s; }
        .hk-cs-zoom[data-open="true"] { transform: none; transition-delay: 0s; }
        /* its shadow is a layer of its own that fades, so nothing is painted again as it grows */
        .hk-cs-zoom::before { content: ""; position: absolute; inset: 0; border-radius: 14px; box-shadow: 0 22px 60px rgba(0,3,28,0.75); opacity: 0; transition: opacity 0.35s ease 0.4s; }
        .hk-cs-zoom[data-open="true"]::before { opacity: 1; transition-delay: 0s; }
        .hk-cs-zoom-in { position: absolute; inset: 0; overflow: hidden; border-radius: 14px; background: #00031C; }
        .hk-cs-zoom-in > img, .hk-cs-zoom-in > video, .hk-cs-zoom-in > .hk-cs-shelf-none { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .hk-cs-zoom-in > .hk-cs-shelf-none { font-size: 1.15rem; background: linear-gradient(135deg, hsl(var(--h) 60% 30%), hsl(var(--h) 50% 10%)); }
        .hk-cs-zoom-in > video { opacity: 0; transition: opacity 0.3s linear; }
        .hk-cs-zoom-in > video[data-on="true"] { opacity: 1; }
        .hk-cs-zoom-sound { --bg: #3a3b3e; position: absolute; top: 0.7rem; right: 0.7rem; width: 38px; height: 38px; padding: 0; border-radius: 50%; border: 0; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; background: var(--bg); color: #fff; }
        .hk-cs-zoom-sound:hover { --bg: #4b4c50; }
        .hk-cs-zoom-sound:focus-visible { outline: 2px solid #5ab8ff; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { .hk-cs-zoom, .hk-cs-zoom::before, .hk-cs-zoom-in > video { transition: none; } }
        .hk-cs-shelf-pic { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 10px; background: linear-gradient(135deg, hsl(var(--h) 60% 30%), hsl(var(--h) 50% 10%)); }
        .hk-cs-shelf-none { display: flex; align-items: center; justify-content: center; padding: 0.5rem; font-size: 0.85rem; font-weight: 600; line-height: 1.3; color: #fff; }
        .hk-cs-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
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
          /* on a phone the header is its words and buttons only: the same picture is in the course section just
             below (John 12/12: "don't show the header image in mobile") */
          .hk-cs-hero-pic { display: none; }
          .hk-cs-course { grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }
          .hk-cs-pay { grid-template-columns: minmax(0, 1fr); }
          .hk-cs-panel { grid-template-columns: minmax(0, 1fr); gap: 1.5rem; padding: 1.1rem; border-radius: 20px; }
          .hk-cs-shelf-page { display: contents; }
          .hk-cs-shelf { flex: 0 0 100%; scroll-snap-align: start; grid-template-columns: repeat(2, minmax(0, 1fr)); }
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
            <p style={{ ...body, fontSize: "1.12rem", maxWidth: "580px" }}>{HERO.body}{showFree ? ` ${HERO.bodyFree}` : ""}</p>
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
              {showLibraries ? <a href="#get-started" style={showFree ? ghostBtn : ctaBtn} data-hk-event="landing.cta_click" data-hk-action="get_started" data-hk-where="hero">{HERO.secondary}</a> : null}
              {!showFree && !showLibraries ? <a href={APP} style={ctaBtn}>{HERO.fallbackButton}</a> : null}
            </div>
          </Reveal>

          {showFree && free?.cover ? (
            <div className="hk-cs-hero-pic">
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
            </div>
          ) : null}
        </div>
      </section>

      {/* ── 2. Start free: the open course, shown as the app shows it; its lessons play in the app ── */}
      {showFree && free ? (
        <section id="start-free" className="hk-cs-anchor" style={section}>
          <div style={{ maxWidth: "1080px", margin: "0 auto" }}>
            <Reveal direction="up">
              <Eyebrow>{FREE.eyebrow}</Eyebrow>
              <h2 style={heading}>{FREE.title}</h2>
              <p style={{ ...body, maxWidth: "680px" }}>{FREE.intro}</p>
              <div className="hk-cs-course" style={{ marginTop: "2rem" }}>
                {free.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="hk-cs-course-cover" src={free.cover} alt="" />
                ) : null}
                <div>
                  <h3 style={{ ...heading, margin: 0, fontSize: "clamp(1.5rem, 3.2vw, 2rem)" }}>{free.title}</h3>
                  {free.subtitle ? <p style={{ ...body, marginTop: "0.5rem", fontSize: "1rem" }}>{free.subtitle}</p> : null}
                  <ul className="hk-cs-facts">
                    {free.teacher ? <li>{fill(FREE.withTeacher, { teacher: free.teacher })}</li> : null}
                    <li>{fill(lessonCount === 1 ? FREE.lessonOne : FREE.lessonMany, { n: lessonCount })}</li>
                    <li>{fill(FREE.about, { minutes: freeMinutes })}</li>
                    {free.level ? <li className="hk-cs-fact-tag">{free.level.charAt(0).toUpperCase() + free.level.slice(1)}</li> : null}
                    <li className="hk-cs-fact-tag hk-cs-fact-free">{FREE.freeTag}</li>
                  </ul>
                  <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.9rem", flexWrap: "wrap", alignItems: "center" }}>
                    <a href={`${APP}${free.startPath}`} style={{ ...ctaBtn, padding: "0.75rem 1.6rem", fontSize: "0.95rem", boxShadow: "none" }}
                      data-hk-event="landing.lesson" data-hk-action="start_course" data-hk-where="free_course">{FREE.start}</a>
                    <span style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.5)" }}>{FREE.noAccount}</span>
                  </div>
                </div>
              </div>
              {free.description ? (
                <p style={{ ...body, marginTop: "1.75rem", fontSize: "0.98rem", maxWidth: "760px", whiteSpace: "pre-line" }}>{free.description}</p>
              ) : null}
            </Reveal>
            <div className="hk-cs-stages">
              {free.stages.map((stage, index) => (
                <Reveal key={stage.title + index} direction="up" delay={index * 80}>
                  <div className="hk-cs-stage">
                    <span className="hk-cs-num" aria-hidden="true">{index + 1}</span>
                    <div style={{ minWidth: 0 }}>
                      <h3 className="hk-cs-stage-title">{stage.title}</h3>
                      {stage.summary ? <p className="hk-cs-stage-text">{stage.summary}</p> : null}
                      <ul className="hk-cs-lessons">
                        {stage.lessons.map((l) => (
                          <li key={l.path}>
                            <a href={`${APP}${l.path}`} data-hk-event="landing.lesson" data-hk-action="open_lesson" data-hk-where="free_course">
                              <span className="hk-cs-lesson-play" aria-hidden="true">
                                <svg width="10" height="12" viewBox="0 0 22 26"><path d="M2 1.5 L20.5 13 L2 24.5 Z" fill="currentColor" /></svg>
                              </span>
                              <strong>{l.title}</strong>
                              {l.seconds > 0 ? <span className="hk-cs-lesson-time">{clock(l.seconds)}</span> : null}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ── 3. The libraries: what is in each ── */}
      {showLibraries ? (
        <section id="libraries" className="hk-cs-anchor" style={section}>
          <div style={{ maxWidth: "1150px", margin: "0 auto" }}>
            <Reveal direction="up">
              <div style={{ textAlign: "center", maxWidth: "640px", margin: "0 auto" }}>
                <Eyebrow>{LIBRARIES.eyebrow}</Eyebrow>
                <h2 style={heading}>{LIBRARIES.title}</h2>
                <p style={body}>{LIBRARIES.intro}</p>
              </div>
            </Reveal>
            <StickyStack className="hk-cs-stack">
              {libraries.map((l) => {
                const copy = LIBRARY_COPY[l.key];
                return (
                  <article key={l.key} className="hk-cs-panel" data-stack-panel="" style={{ "--h": copy?.hue ?? 128 } as React.CSSProperties}>
                    <div>
                      <div className="hk-cs-banner" aria-hidden="true">
                        <strong>{l.label}</strong>
                        <span>{LIBRARIES.bannerWord}</span>
                      </div>
                      <p className="hk-cs-panel-label">{l.label} · {fill(l.courses.length === 1 ? LIBRARIES.courseOne : LIBRARIES.courseMany, { n: l.courses.length })}</p>
                      <h3>{copy?.head ?? l.label}</h3>
                      {l.about ? <p className="hk-cs-panel-about">{l.about}</p> : null}
                      {copy?.points.length ? (
                        <ul className="hk-cs-panel-points">
                          {copy.points.map((point) => (
                            <li key={point}>
                              <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                              {point}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {copy?.note ? <p className="hk-cs-panel-note">{copy.note}</p> : null}
                      <div className="hk-cs-panel-buy">
                        <PickLibrary library={l.key} className="hk-cs-lib-btn">
                          {LIBRARIES.choose}
                          <span className="hk-cs-sr">: {l.label}</span>
                        </PickLibrary>
                        {prices ? <span>{fill(LIBRARIES.price, { price: money(prices.one.month) })}</span> : null}
                      </div>
                    </div>
                    <CourseShelf library={l.label} copy={LIBRARIES.shelf} courses={l.courses.map((c) => ({ slug: c.slug, title: c.title, cover: c.cover, preview: c.preview }))} />
                  </article>
                );
              })}
            </StickyStack>
          </div>
        </section>
      ) : null}

      {/* ── 4. Get started today: the picker ── */}
      {showLibraries && prices && data ? (
        <section id="get-started" className="hk-cs-anchor" style={{ ...section, background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(12,176,1,0.08), transparent 70%)" }}>
          <div style={{ maxWidth: "1150px", margin: "0 auto" }}>
            <Reveal direction="up">
              <div style={{ textAlign: "center", maxWidth: "640px", margin: "0 auto 2rem" }}>
                <Eyebrow>{PICKER_HEAD.eyebrow}</Eyebrow>
                <h2 style={heading}>{PICKER_HEAD.title}</h2>
                <p style={body}>{PICKER_HEAD.intro}</p>
              </div>
            </Reveal>
            <CoursePicker
              app={APP}
              open={data.open}
              plans={data.plans}
              prices={{ one: prices.one, all: prices.all }}
              libraries={libraries.map((l) => ({
                key: l.key,
                label: l.label,
                about: l.about,
                courses: l.courses.length,
                hue: LIBRARY_COPY[l.key]?.hue,
              }))}
              copy={PICKER}
            />
            <p style={{ marginTop: "1.5rem", textAlign: "center", fontSize: "0.92rem", color: "rgba(255,255,255,0.55)" }}>
              <a href="#paying" style={{ color: GREEN, fontWeight: 700, textDecoration: "none" }}>{PAYING.eyebrow} →</a>
            </p>
          </div>
        </section>
      ) : null}

      {/* ── 5. How paying works ── */}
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

      {/* ── 6. FAQ ── */}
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
