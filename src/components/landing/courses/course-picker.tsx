// src/components/landing/courses/course-picker.tsx
//
// The picker on /hi/courses (John 12/12: "the selection tool that we are creating should be directly on the landing
// page in case they want to just get started"; "(Get Started Today) - package area so they can just purchase right
// away"). The same three things the app's join steps ask, on one screen: the membership, the libraries (one or more,
// or all of them), and what it comes to, by the month or the year. "Continue" opens the app's confirm step
// (/learn/join?...&step=3) with everything picked here; the app signs them in or makes their account, checks what
// they already have, and takes the payment. Nothing is paid or promised on this page: the prices are the app's
// (its /learn/catalog), and the app works the real total out again.
//
// By the year is what shows first (John 12/12: "show the year as the default"). All libraries is its own block under
// the single ones, larger and in colour (John 12/12: "make our all libraries different and cooler then the others").
// Once the single libraries ticked cost what All libraries does (three), they have All libraries: its block is
// ticked, every row's price reads "Included", and the plan says All libraries. Only the rows the visitor ticked stay
// ticked: the others are not ticked for them (John 12/12: "only show the ones selected and offer the all library
// don't select all of them for the user - just if it equals the amount of All if should select all - cuz right now
// you select all of them and I would need to unselect all if I only wanted one or two"). So unticking one of three
// leaves the other two, at their own price. (John 12/12: "at a certain point the amount of packages you select will
// qualify the person for All libraries make sure we have that built in"). The app does the same when it reads the
// link (its rules.ts, settlePicks), so the two cannot disagree.
//
// There is no "I'm already a member" choice to make (John 12/12: "wouldn't we already know that they a paying member
// because of their login and if the goes to the next page after select a package we would make them login or create
// an account"). A visitor signed in to humankind with a paid membership is known here (the site's own look at who is
// signed in, hooks/use-humankind-user.ts, the same one the menu uses): the membership step says so and the total is
// their libraries alone. Anyone else picks a membership; if they turn out to be a member when they sign in on the
// next step, the app leaves the membership out (its features/learn/pages/join.tsx). What this page shows is a
// look only: the app decides what is charged.
//
// The words come from the page (src/app/hi/courses/page.tsx), with {tokens} filled in here.
"use client";

import { useEffect, useMemo, useState } from "react";
import { useHumankindUser } from "@/hooks/use-humankind-user";
import { fill, money } from "./format";

export type PickerPlan = { key: "online" | "full"; title: string; tagline: string; features: string[]; month: number | null; year: number | null };
/** `hue`: the library's colour on the page (its panel), for its picture on its row and its ring on the All libraries banner */
export type PickerLibrary = { key: string; label: string; about: string; courses: number; hue?: number };
export type PickerCopy = {
  monthly: string;
  yearly: string;
  /** {months} = how many months a library's year comes to less than twelve */
  yearlyNote: string;
  perMonth: string;
  perYear: string;
  membershipStep: string;
  membershipHint: string;
  /** under the memberships, for a member who is not signed in here: the app sees their membership when they sign in */
  memberNote: string;
  /** the membership step of a visitor signed in with a paid membership */
  memberHint: string;
  memberTitle: string;
  memberText: string;
  monthlyOnly: string;
  librariesStep: string;
  librariesHint: string;
  courseOne: string;
  courseMany: string;
  included: string;
  /** under "Included" on a row while All libraries is the choice */
  includedIn: string;
  allLabel: string;
  /** over the All libraries block */
  allOr: string;
  /** {libraries} = how many */
  allTitle: string;
  allSub: string;
  /** the small marks under it; {libraries} {courses} (e.g. "46 courses") */
  allChips: string[];
  /** {libraries} {n}: every library for the price of n single ones; shown while that is fewer than all of them */
  allFor: string;
  /** one short of All libraries; {n} = how many single ones cost what All libraries does */
  allNext: string;
  /** enough single ones ticked: they have All libraries; {n} as above, {price} = its price */
  allReached: string;
  summaryTitle: string;
  membershipLine: string;
  nothing: string;
  totalMember: string;
  button: string;
  after: string;
  /** shown while Learn is switched off in the app: nothing can be bought yet */
  soon: string;
  /** the three ready-made plans over the picker (John 12/18, after Angel's plan page: one price per plan) */
  quick: {
    oneTitle: string;
    allTitle: string;
    fullTitle: string;
    popular: string;
    /** the sum under a plan's price; {membership} {libraries} are prices with their period */
    oneSum: string;
    allSum: string;
    fullSum: string;
    /** for a member already paying: the libraries alone */
    memberSum: string;
    oneFeatures: string[];
    allFeatures: string[];
    fullFeatures: string[];
    which: string;
    button: string;
    /** the button that opens the picker below, and the one that closes it */
    own: string;
    ownClose: string;
    /** under the plans until midnight Arizona, December 31 (John's price promise) */
    lock: string;
  };
};

type Every = "month" | "year";
type Membership = "online" | "full" | "member";
/** the memberships courses are for, as the app names them: Online and Full (John 12/16: not Kids) */
const PAID_TIERS = ["online", "full"];
type Price = { month: number; year: number };

const GREEN = "#0CB001";
/** another part of the page asks for a library to be ticked (the libraries' cards) */
const PICK = "hk-courses-pick";

/** "Choose this library" on a library's card: ticks it in the picker and goes there */
export function PickLibrary({ library, children, className }: { library: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href="#get-started"
      className={className}
      data-hk-event="landing.cta_click"
      data-hk-action="choose_library"
      data-hk-where={library}
      onClick={() => window.dispatchEvent(new CustomEvent(PICK, { detail: library }))}
    >
      {children}
    </a>
  );
}

export function CoursePicker({
  app, open, plans, libraries, prices, copy,
}: {
  app: string;
  open: boolean;
  plans: PickerPlan[];
  libraries: PickerLibrary[];
  prices: { one: Price; all: Price };
  copy: PickerCopy;
}) {
  // by the year first, unless no membership can be paid by the year at all; and the membership picked first is one
  // that can be paid that way
  const [every, setEvery] = useState<Every>(() => (plans.length && !plans.some((p) => p.year != null) ? "month" : "year"));
  const [membership, setMembership] = useState<Membership>(() => (plans.find((p) => p.year != null) ?? plans[0])?.key ?? "member");
  const [singles, setSingles] = useState<string[]>([]);
  /** All libraries ticked itself; enough single ones ticked comes to the same (`reached`, below) */
  const [allTicked, setAll] = useState(false);
  /** the library the One library plan is for; the picker (build your own) is closed until asked for */
  const [oneLib, setOneLib] = useState<string>(() => libraries[0]?.key ?? "");
  const [own, setOwn] = useState(false);

  useEffect(() => {
    const onPick = (e: Event) => {
      const key = (e as CustomEvent<string>).detail;
      if (key === "all") { setAll(true); return; }
      if (libraries.some((l) => l.key === key)) {
        setSingles((was) => (was.includes(key) ? was : [...was, key]));
        setOneLib(key);   // the One library plan offers the one chosen on its card
      }
    };
    window.addEventListener(PICK, onPick);
    return () => window.removeEventListener(PICK, onPick);
  }, [libraries]);

  // the period changes: a membership with no price for the new period gives way to one that has (and stays given
  // way, so going back does not quietly bring the dearer one in again)
  const period = (to: Every) => {
    setEvery(to);
    setMembership((was) => (was !== "member" && plans.find((p) => p.key === was)?.[to] == null ? (plans.find((p) => p[to] != null)?.key ?? "member") : was));
  };
  const per = every === "month" ? copy.perMonth : copy.perYear;
  const planPrice = (p: PickerPlan): number | null => p[every];
  // a plan with no price for this period (Full by the year, until the app has one) cannot be the one picked
  // signed in to humankind with a paid membership: nothing to pick (nobody is known on the first paint, so it
  // matches what the server sent)
  const { user } = useHumankindUser();
  const signedIn = !!user;
  const paying = PAID_TIERS.includes(user?.tier ?? "");
  const picked: Membership = paying ? "member" : membership !== "member" && planPrice(plans.find((p) => p.key === membership) ?? plans[0]) == null
    ? (plans.find((p) => planPrice(p) != null)?.key ?? "member")
    : membership;
  const plan = picked === "member" ? null : plans.find((p) => p.key === picked) ?? null;

  const ticked = libraries.filter((l) => singles.includes(l.key)).map((l) => l.key);
  // how many single libraries cost what All libraries does (three): at that many they have All libraries
  const allAt = Math.max(1, Math.ceil(prices.all[every] / Math.max(1, prices.one[every])));
  const reached = !allTicked && ticked.length >= allAt;
  const all = allTicked || reached;
  const picks = all ? ["all"] : ticked;
  const librariesCents = all ? prices.all[every] : picks.length * prices.one[every];
  const planCents = plan ? planPrice(plan) ?? 0 : 0;
  const total = planCents + librariesCents;
  const totalCourses = useMemo(() => libraries.reduce((n, l) => n + l.courses, 0), [libraries]);
  const courses = (n: number) => fill(n === 1 ? copy.courseOne : copy.courseMany, { n });
  const yearMonths = Math.round((prices.one.month * 12 - prices.one.year) / Math.max(1, prices.one.month));
  const oneShort = !all && allAt > 1 && libraries.length >= allAt && ticked.length === allAt - 1;
  // "N libraries for the price of n" is said only where it is exactly so
  const exact = prices.all[every] === allAt * prices.one[every];
  // unticking All libraries: back to the single ones ticked before it, unless those are what made it All libraries
  const leaveAll = () => { setAll(false); if (ticked.length >= allAt) setSingles([]); };
  const nothing = !plan && picks.length === 0;

  const href = (() => {
    const q = new URLSearchParams();
    if (plan) q.set("plan", plan.key);
    if (picks.length) q.set("library", picks.join(","));
    q.set("every", every);
    q.set("step", "3");
    return `${app}/learn/join?${q}`;
  })();

  // the ready-made plans: one total each, the membership in it (a member already paying sees the libraries alone)
  const online = plans.find((p) => p.key === "online") ?? null;
  const fullPlan = plans.find((p) => p.key === "full") ?? null;
  const onlineCents = online?.[every] ?? null;
  const link = (q: Record<string, string>) => `${app}/learn/join?${new URLSearchParams({ ...q, step: "3" })}`;
  const lockOn = Date.now() < Date.UTC(2027, 0, 1, 7);   // midnight Arizona, January 1
  type Quick = { key: string; title: string; cents: number; per: string; sum: string; features: string[]; href: string; popular?: boolean; which?: boolean };
  const quick: Quick[] = [];
  if (paying || onlineCents != null) {
    const memberSum = (lib: number) => fill(copy.quick.memberSum, { libraries: `${money(lib)} ${per}` });
    quick.push({
      key: "one", title: copy.quick.oneTitle, cents: (paying ? 0 : onlineCents ?? 0) + prices.one[every], per,
      sum: paying ? memberSum(prices.one[every]) : fill(copy.quick.oneSum, { membership: money(onlineCents ?? 0), libraries: `${money(prices.one[every])} ${per}` }),
      features: copy.quick.oneFeatures, which: true,
      href: link({ ...(paying ? {} : { plan: "online" }), library: oneLib, every }),
    });
    quick.push({
      key: "all", title: copy.quick.allTitle, cents: (paying ? 0 : onlineCents ?? 0) + prices.all[every], per, popular: true,
      sum: paying ? memberSum(prices.all[every]) : fill(copy.quick.allSum, { membership: money(onlineCents ?? 0), libraries: `${money(prices.all[every])} ${per}` }),
      features: fill(copy.quick.allFeatures.join("\n"), { libraries: libraries.length, courses: courses(totalCourses) }).split("\n"),
      href: link({ ...(paying ? {} : { plan: "online" }), library: "all", every }),
    });
  }
  // Full is paid by the month only (John 12/16): its plan says so, whichever period is picked above
  if (!paying && fullPlan?.month != null) {
    quick.push({
      key: "full", title: copy.quick.fullTitle, cents: fullPlan.month + prices.all.month, per: `${copy.perMonth} · ${copy.monthlyOnly}`,
      sum: fill(copy.quick.fullSum, { membership: money(fullPlan.month), libraries: `${money(prices.all.month)} ${copy.perMonth}` }),
      features: copy.quick.fullFeatures, href: link({ plan: "full", library: "all", every: "month" }),
    });
  }

  const toggle = (key: string) => setSingles((was) => (was.includes(key) ? was.filter((k) => k !== key) : [...was, key]));

  return (
    <div className="hk-pk">
      <style>{`
        .hk-pk { max-width: 880px; margin: 0 auto; }
        .hk-pk-switch { display: inline-flex; padding: 4px; border-radius: 99px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); }
        .hk-pk-switch button { border: 0; background: none; color: rgba(255,255,255,0.65); font-family: inherit; font-size: 0.92rem; font-weight: 600; padding: 0.55rem 1.4rem; border-radius: 99px; cursor: pointer; }
        .hk-pk-switch button[aria-pressed="true"] { background: #fff; color: #00031C; }
        .hk-pk-switch button:focus-visible, .hk-pk-row:has(input:focus-visible), .hk-pk-plan:has(input:focus-visible), .hk-pk-cta:focus-visible { outline: 2px solid #5ab8ff; outline-offset: 2px; }
        .hk-pk-step { margin: 2.25rem 0 0; display: flex; align-items: baseline; gap: 0.75rem; flex-wrap: wrap; }
        .hk-pk-step h3 { margin: 0; font-size: 1.15rem; font-weight: 800; color: #fff; }
        .hk-pk-step p { margin: 0; font-size: 0.9rem; color: rgba(255,255,255,0.55); }
        .hk-pk-plans { margin-top: 0.9rem; display: grid; grid-template-columns: repeat(var(--n, 2), minmax(0, 1fr)); gap: 0.8rem; }
        .hk-pk-member { margin: 0.8rem 0 0; font-size: 0.9rem; line-height: 1.55; color: rgba(255,255,255,0.62); }
        .hk-pk-plan { position: relative; display: block; cursor: pointer; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.03); border-radius: 16px; padding: 1.1rem 1.1rem 1.2rem; }
        .hk-pk-plan[data-on="true"] { border-color: ${GREEN}; background: rgba(12,176,1,0.08); }
        .hk-pk-plan[data-off="true"] { opacity: 0.5; cursor: not-allowed; }
        .hk-pk-plan input, .hk-pk-row input { position: absolute; opacity: 0; pointer-events: none; }
        .hk-pk-plan strong { display: block; font-size: 1.02rem; font-weight: 700; color: #fff; padding-right: 1.9rem; }
        .hk-pk-plan-price { display: block; margin-top: 0.3rem; font-size: 1.35rem; font-weight: 800; color: #fff; letter-spacing: -0.01em; }
        .hk-pk-plan-price small { font-size: 0.82rem; font-weight: 600; color: rgba(255,255,255,0.5); letter-spacing: 0; }
        .hk-pk-plan-text { display: block; margin-top: 0.45rem; font-size: 0.86rem; line-height: 1.5; color: rgba(255,255,255,0.62); }
        .hk-pk-plan ul { list-style: none; margin: 0.6rem 0 0; padding: 0; display: grid; gap: 0.3rem; }
        .hk-pk-plan li { display: flex; gap: 0.4rem; font-size: 0.84rem; line-height: 1.4; color: rgba(255,255,255,0.75); }
        .hk-pk-dot { position: absolute; top: 1.05rem; right: 1rem; width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,0.4); display: inline-flex; align-items: center; justify-content: center; }
        [data-on="true"] > .hk-pk-dot { border-color: ${GREEN}; background: ${GREEN}; }
        .hk-pk-rows { margin-top: 0.9rem; display: grid; gap: 0.75rem; }
        .hk-pk-row { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; gap: 1.25rem; align-items: center; cursor: pointer; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.03); border-radius: 16px; padding: 0.75rem 1.5rem 0.75rem 0.75rem; }
        .hk-pk-row[data-on="true"] { border-color: ${GREEN}; background: rgba(12,176,1,0.08); }
        .hk-pk-inc { font-size: 1.15rem; color: #7CE676; }
        .hk-pk-thumb { position: relative; overflow: hidden; width: 150px; aspect-ratio: 16 / 9; border-radius: 11px; display: block; background: radial-gradient(circle at 82% 28%, hsl(var(--h) 90% 72% / 0.85), transparent 46%), radial-gradient(circle at 60% 85%, hsl(calc(var(--h) + 40) 80% 55% / 0.5), transparent 55%), linear-gradient(135deg, hsl(var(--h) 72% 38%), hsl(calc(var(--h) + 24) 64% 16%)); }
        .hk-pk-thumb::after { content: ""; position: absolute; right: 9%; top: 14%; width: 34%; aspect-ratio: 1; border-radius: 50%; border: 1px solid rgba(255,255,255,0.6); box-shadow: 0 0 10px hsl(var(--h) 90% 75% / 0.6), inset 0 0 8px rgba(255,255,255,0.25); }
        .hk-pk-row strong { display: block; font-size: 1.25rem; font-weight: 700; line-height: 1.25; color: #fff; }
        .hk-pk-row-about { display: block; margin-top: 0.2rem; font-size: 1rem; line-height: 1.45; color: rgba(255,255,255,0.65); }
        .hk-pk-row-count { display: block; margin-top: 0.3rem; font-size: 0.88rem; font-weight: 700; color: #7CE676; }
        .hk-pk-row-price { text-align: right; font-size: 1.6rem; font-weight: 800; line-height: 1.15; color: #fff; white-space: nowrap; }
        .hk-pk-row-price small { display: block; font-size: 0.86rem; font-weight: 600; color: rgba(255,255,255,0.55); }
        .hk-pk-row .hk-pk-box { width: 26px; height: 26px; border-radius: 7px; }
        .hk-pk-box { width: 22px; height: 22px; border-radius: 6px; border: 1.5px solid rgba(255,255,255,0.4); display: inline-flex; align-items: center; justify-content: center; }
        [data-on="true"] > .hk-pk-box { border-color: ${GREEN}; background: ${GREEN}; }
        .hk-pk-hint { margin: 0.8rem 0 0; min-height: 1.4em; font-size: 0.92rem; font-weight: 600; color: #7CE676; text-align: center; }
        .hk-pk-or { margin: 1.4rem 0 1rem; display: flex; align-items: center; gap: 1rem; font-size: 0.78rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #E9C46A; }
        .hk-pk-or::before, .hk-pk-or::after { content: ""; flex: 1; height: 1px; background: rgba(255,255,255,0.14); }
        .hk-pk-allcard { position: relative; display: block; cursor: pointer; border-radius: 22px; overflow: hidden; border: 1.5px solid rgba(190,150,255,0.45); background: linear-gradient(180deg, #5a16a8 0%, #2a0a52 100%); box-shadow: 0 24px 70px rgba(90,22,168,0.35); transition: transform 180ms ease, box-shadow 180ms ease; }
        .hk-pk-allcard:hover { transform: translateY(-2px); box-shadow: 0 28px 80px rgba(120,60,220,0.45); }
        .hk-pk-allcard[data-on="true"] { border-color: ${GREEN}; box-shadow: 0 0 0 3px rgba(12,176,1,0.35), 0 24px 70px rgba(12,176,1,0.22); }
        .hk-pk-allcard:has(input:focus-visible) { outline: 2px solid #5ab8ff; outline-offset: 3px; }
        .hk-pk-allcard input { position: absolute; opacity: 0; pointer-events: none; }
        .hk-pk-allart { position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; aspect-ratio: 16 / 5; min-height: 150px; width: 100%; background: linear-gradient(115deg, #0b1d6e 0%, #4a1fb8 38%, #8a2be2 62%, #12a3b8 100%); background-size: 180% 180%; animation: hk-pk-drift 14s ease-in-out infinite alternate; }
        .hk-pk-ring { position: absolute; top: 50%; aspect-ratio: 1; height: 150%; border-radius: 50%; transform: translate(-50%, -50%); border: 2px solid hsl(var(--h) 95% 78% / 0.75); background: radial-gradient(circle at 35% 30%, hsl(var(--h) 95% 75% / 0.38), hsl(var(--h) 90% 50% / 0.06) 62%); box-shadow: 0 0 46px hsl(var(--h) 95% 65% / 0.45), inset 0 0 34px hsl(var(--h) 95% 85% / 0.22); mix-blend-mode: screen; }
        .hk-pk-allword { position: relative; z-index: 1; padding: 0 1rem; text-align: center; font-size: clamp(2rem, 7.2vw, 4.4rem); font-weight: 900; font-style: italic; line-height: 0.95; letter-spacing: -0.02em; text-transform: uppercase; color: #fff; text-shadow: 0 4px 30px rgba(10,0,40,0.65), 0 0 2px rgba(255,255,255,0.6); }
        .hk-pk-allbody { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 1.1rem; align-items: center; padding: 1.2rem 1.4rem 1.35rem; }
        .hk-pk-allbody strong { display: block; font-size: clamp(1.2rem, 2.4vw, 1.55rem); font-weight: 800; letter-spacing: -0.01em; line-height: 1.2; color: #fff; }
        .hk-pk-allsub { display: block; margin-top: 0.4rem; font-size: 0.96rem; color: rgba(255,255,255,0.85); }
        .hk-pk-chips { margin-top: 0.75rem; display: flex; flex-wrap: wrap; gap: 0.45rem; }
        .hk-pk-chips span { font-size: 0.8rem; font-weight: 600; color: #fff; padding: 0.28rem 0.7rem; border-radius: 8px; border: 1px solid rgba(255,255,255,0.3); background: rgba(255,255,255,0.08); }
        .hk-pk-chips .hk-pk-chip-for { border-color: transparent; background: #E9C46A; color: #2a0a52; font-weight: 800; }
        .hk-pk-allprice { text-align: right; font-size: clamp(1.5rem, 3.4vw, 2rem); font-weight: 800; color: #fff; white-space: nowrap; letter-spacing: -0.01em; }
        .hk-pk-allprice small { display: block; font-size: 0.82rem; font-weight: 600; letter-spacing: 0; color: rgba(255,255,255,0.75); }
        .hk-pk-allbody .hk-pk-box { width: 28px; height: 28px; border-radius: 8px; border-color: rgba(255,255,255,0.7); }
        .hk-pk-allcard[data-on="true"] .hk-pk-box { border-color: ${GREEN}; background: ${GREEN}; }
        @keyframes hk-pk-drift { from { background-position: 0% 40%; } to { background-position: 100% 60%; } }
        @media (prefers-reduced-motion: reduce) { .hk-pk-allart { animation: none; } .hk-pk-allcard { transition: none; } }
        .hk-pk-sum { margin-top: 2.25rem; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.04); border-radius: 18px; padding: 1.4rem 1.5rem 1.5rem; }
        .hk-pk-sum h3 { margin: 0 0 0.6rem; font-size: 1.05rem; font-weight: 800; color: #fff; }
        .hk-pk-line { display: flex; justify-content: space-between; gap: 1rem; padding: 0.4rem 0; font-size: 0.96rem; color: rgba(255,255,255,0.82); }
        .hk-pk-line span:last-child { white-space: nowrap; font-variant-numeric: tabular-nums; }
        .hk-pk-total { margin-top: 0.5rem; padding-top: 0.85rem; border-top: 1px solid rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .hk-pk-total strong { font-size: 1.5rem; font-weight: 800; color: #fff; letter-spacing: -0.01em; }
        .hk-pk-total small { font-size: 0.9rem; font-weight: 600; color: rgba(255,255,255,0.55); }
        .hk-pk-cta { display: inline-block; background: ${GREEN}; color: #fff; padding: 0.9rem 2.2rem; border-radius: 99px; font-size: 1rem; font-weight: 700; text-decoration: none; box-shadow: 0 0 32px rgba(12,176,1,0.35); }
        .hk-pk-cta[aria-disabled] { background: rgba(255,255,255,0.12); color: rgba(255,255,255,0.5); box-shadow: none; pointer-events: none; }
        .hk-pk-after { margin: 0.9rem 0 0; font-size: 0.86rem; line-height: 1.55; color: rgba(255,255,255,0.5); }
        .hk-pk-soon { margin: 0 auto 1.5rem; max-width: 640px; padding: 0.7rem 1.1rem; border-radius: 12px; border: 1px solid rgba(12,176,1,0.35); background: rgba(12,176,1,0.07); font-size: 0.95rem; color: rgba(255,255,255,0.88); text-align: center; }
        .hk-pk-quick { margin-top: 1.6rem; display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 0.9rem; align-items: stretch; }
        .hk-pk-q { position: relative; display: flex; flex-direction: column; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.04); border-radius: 18px; padding: 1.4rem 1.25rem 1.3rem; }
        .hk-pk-q[data-pop] { border: 2px solid ${GREEN}; background: rgba(12,176,1,0.08); box-shadow: 0 18px 50px rgba(12,176,1,0.16); }
        .hk-pk-q-pop { position: absolute; top: -0.8rem; left: 50%; transform: translateX(-50%); white-space: nowrap; background: ${GREEN}; color: #fff; font-size: 0.76rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; padding: 0.3rem 0.8rem; border-radius: 99px; }
        .hk-pk-q strong { font-size: 1.15rem; font-weight: 800; color: #fff; }
        .hk-pk-q-price { margin-top: 0.5rem; font-size: 2rem; font-weight: 800; color: #fff; letter-spacing: -0.01em; line-height: 1.1; }
        .hk-pk-q-price small { font-size: 0.86rem; font-weight: 600; color: rgba(255,255,255,0.55); letter-spacing: 0; }
        .hk-pk-q-sum { margin-top: 0.35rem; font-size: 0.84rem; line-height: 1.45; color: rgba(255,255,255,0.55); }
        .hk-pk-q-which { margin-top: 0.85rem; display: grid; gap: 0.35rem; font-size: 0.84rem; font-weight: 600; color: rgba(255,255,255,0.75); }
        .hk-pk-q-which select { font: inherit; font-size: 0.95rem; color: #fff; background: #0b0e2a; border: 1px solid rgba(255,255,255,0.25); border-radius: 10px; padding: 0.55rem 0.7rem; }
        .hk-pk-q ul { list-style: none; margin: 0.9rem 0 1.2rem; padding: 0; display: grid; gap: 0.4rem; }
        .hk-pk-q li { display: flex; gap: 0.45rem; font-size: 0.9rem; line-height: 1.4; color: rgba(255,255,255,0.8); }
        .hk-pk-q-cta { margin-top: auto; text-align: center; }
        .hk-pk-lock { margin: 1.1rem 0 0; text-align: center; font-size: 0.95rem; font-weight: 600; color: #E9C46A; }
        .hk-pk-own { border: 0; background: none; font-family: inherit; font-size: 0.95rem; font-weight: 700; color: #7CE676; cursor: pointer; text-decoration: underline; text-underline-offset: 4px; }
        .hk-pk-own:focus-visible { outline: 2px solid #5ab8ff; outline-offset: 3px; }
        @media (max-width: 760px) {
          .hk-pk-quick { grid-template-columns: minmax(0, 1fr); gap: 1.3rem; }
          .hk-pk-plans { grid-template-columns: minmax(0, 1fr); }
          /* a card at phone width: the picture, then the words, then the price with the tick box beside it
             (John 12/14, of mindvalley.com's list on a phone: "this is the view for the phone") */
          .hk-pk-row { grid-template-columns: minmax(0, 1fr) auto; gap: 0.8rem 1rem; padding: 1rem; }
          .hk-pk-thumb { grid-column: 1 / -1; width: 150px; }
          .hk-pk-row-text { grid-column: 1 / -1; }
          .hk-pk-row strong { font-size: 1.15rem; }
          .hk-pk-row-about { font-size: 0.95rem; }
          .hk-pk-row-price { grid-column: 1; text-align: left; font-size: 1.35rem; }
          .hk-pk-row-price small { display: inline; margin-left: 0.3rem; }
          .hk-pk-row .hk-pk-box { grid-column: 2; align-self: center; }
          .hk-pk-allbody { grid-template-columns: minmax(0, 1fr) auto; padding: 1rem 1.05rem 1.15rem; }
          .hk-pk-allbody > span:first-child { grid-column: 1 / -1; }
          .hk-pk-allprice { text-align: left; }
          .hk-pk-allprice small { display: inline; margin-left: 0.35rem; }
        }
      `}</style>

      {!open ? <p className="hk-pk-soon" role="status">{copy.soon}</p> : null}

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "0.75rem 1rem" }}>
        {/* Yearly first: it is the one the picker opens on (John 12/14: "move the yearly to the left side of the monthly") */}
        <div className="hk-pk-switch" role="group" aria-label={`${copy.yearly} / ${copy.monthly}`}>
          <button type="button" aria-pressed={every === "year"} onClick={() => period("year")}>{copy.yearly}</button>
          <button type="button" aria-pressed={every === "month"} onClick={() => period("month")}>{copy.monthly}</button>
        </div>
        {yearMonths > 0 ? <span style={{ fontSize: "0.88rem", color: "rgba(255,255,255,0.55)" }}>{fill(copy.yearlyNote, { months: yearMonths })}</span> : null}
      </div>

      {/* the three ready-made plans: one price each, straight on to the app's confirm step */}
      {quick.length ? (
        <div className="hk-pk-quick" style={{ "--n": quick.length } as React.CSSProperties}>
          {quick.map((q) => (
            <div key={q.key} className="hk-pk-q" data-pop={q.popular || undefined}>
              {q.popular ? <span className="hk-pk-q-pop">{copy.quick.popular}</span> : null}
              <strong>{q.title}</strong>
              <span className="hk-pk-q-price">{money(q.cents)}<small> {q.per}</small></span>
              <span className="hk-pk-q-sum">{q.sum}</span>
              {q.which && libraries.length > 1 ? (
                <label className="hk-pk-q-which">
                  <span>{copy.quick.which}</span>
                  <select value={oneLib} onChange={(e) => setOneLib(e.target.value)}>
                    {libraries.map((l) => <option key={l.key} value={l.key}>{l.label}</option>)}
                  </select>
                </label>
              ) : null}
              <ul>{q.features.map((f) => <li key={f}><Tick />{f}</li>)}</ul>
              <a
                className="hk-pk-cta hk-pk-q-cta"
                href={open ? q.href : undefined}
                role={open ? undefined : "link"}
                aria-disabled={!open || undefined}
                data-hk-event="landing.plan"
                data-hk-tier={q.key === "one" ? oneLib : "all"}
                data-hk-every={q.key === "full" ? "month" : every}
                data-hk-action={paying ? "member" : q.key === "full" ? "full" : "online"}
                data-hk-where="quick"
              >
                {copy.quick.button}
              </a>
            </div>
          ))}
        </div>
      ) : null}
      {quick.length && lockOn ? <p className="hk-pk-lock">{copy.quick.lock}</p> : null}
      {quick.length ? (
        <p style={{ textAlign: "center", margin: "1.6rem 0 0" }}>
          <button type="button" className="hk-pk-own" aria-expanded={own} onClick={() => setOwn((o) => !o)}>{own ? copy.quick.ownClose : copy.quick.own}</button>
        </p>
      ) : null}

      {!quick.length || own ? (<>
      {/* 1. the membership */}
      <div className="hk-pk-step"><h3>{copy.membershipStep}</h3><p>{paying ? copy.memberHint : copy.membershipHint}</p></div>
      {paying ? (
        <div className="hk-pk-plans" style={{ "--n": 1 } as React.CSSProperties}>
          <div className="hk-pk-plan" data-on="true" style={{ cursor: "default" }}>
            <Dot on round />
            <strong>{copy.memberTitle}</strong>
            <span className="hk-pk-plan-text">{copy.memberText}</span>
          </div>
        </div>
      ) : (<>
      <div className="hk-pk-plans" role="radiogroup" aria-label={copy.membershipStep} style={{ "--n": Math.min(Math.max(plans.length, 1), 3) } as React.CSSProperties}>
        {plans.map((p) => {
          const cents = planPrice(p);
          const off = cents == null;
          const on = picked === p.key;
          return (
            <label key={p.key} className="hk-pk-plan" data-on={on} data-off={off}>
              <input type="radio" name="hk-pk-membership" checked={on} disabled={off} onChange={() => setMembership(p.key)} />
              <Dot on={on} round />
              <strong>{p.title}</strong>
              <span className="hk-pk-plan-price">
                {off ? (p.month != null ? money(p.month) : "") : money(cents)}
                <small> {off ? `${copy.perMonth} · ${copy.monthlyOnly}` : per}</small>
              </span>
              {p.features.length ? (
                <ul>{p.features.slice(0, 3).map((f) => <li key={f}><Tick />{f}</li>)}</ul>
              ) : p.tagline ? <span className="hk-pk-plan-text">{p.tagline}</span> : null}
            </label>
          );
        })}
      </div>
      {/* a member who is not signed in here: the app's next step signs them in and leaves the membership out */}
      {signedIn ? null : <p className="hk-pk-member">{copy.memberNote}</p>}
      </>)}

      {/* 2. the libraries */}
      <div className="hk-pk-step"><h3>{copy.librariesStep}</h3><p>{copy.librariesHint}</p></div>
      <div className="hk-pk-rows" role="group" aria-label={copy.librariesStep}>
        {libraries.map((l) => {
          // ticked only if the visitor ticked it: All libraries does not tick the rows for them
          const on = singles.includes(l.key);
          return (
            <label key={l.key} className="hk-pk-row" data-on={on}>
              <input type="checkbox" checked={on} onChange={() => toggle(l.key)} />
              {/* the library's own picture, as on its panel above: its colour and its ring (John 12/14: "the library
                  thumbnails you designed should also be the ones on the list below"; it was its first course's cover) */}
              <span className="hk-pk-thumb" aria-hidden="true" style={{ "--h": l.hue ?? 128 } as React.CSSProperties} />
              <span className="hk-pk-row-text" style={{ minWidth: 0 }}>
                <strong>{l.label}</strong>
                {l.about ? <span className="hk-pk-row-about">{l.about}</span> : null}
                <span className="hk-pk-row-count">{courses(l.courses)}</span>
              </span>
              <span className="hk-pk-row-price">
                {all ? <><span className="hk-pk-inc">{copy.included}</span><small>{copy.includedIn}</small></> : <>{money(prices.one[every])}<small>{per}</small></>}
              </span>
              <Dot on={on} />
            </label>
          );
        })}
      </div>
      <p className="hk-pk-hint" role="status">
        {reached ? fill(copy.allReached, { n: allAt, price: `${money(prices.all[every])} ${per}` }) : oneShort ? fill(copy.allNext, { n: allAt }) : ""}
      </p>

      {/* All libraries: its own block, unlike the rows above */}
      <div className="hk-pk-or" aria-hidden="true">{copy.allOr}</div>
      <label className="hk-pk-allcard" data-on={all}>
        <input type="checkbox" checked={all} onChange={() => (all ? leaveAll() : setAll(true))} />
        <span className="hk-pk-allart" aria-hidden="true">
          {libraries.map((l, i) => (
            <span
              key={l.key}
              className="hk-pk-ring"
              style={{ "--h": l.hue ?? (i * 47) % 360, left: `${libraries.length > 1 ? 8 + (i * 84) / (libraries.length - 1) : 50}%` } as React.CSSProperties}
            />
          ))}
          <span className="hk-pk-allword">{copy.allLabel}</span>
        </span>
        <span className="hk-pk-allbody">
          <span style={{ minWidth: 0 }}>
            <strong>{fill(copy.allTitle, { libraries: libraries.length })}</strong>
            <span className="hk-pk-allsub">{copy.allSub}</span>
            <span className="hk-pk-chips">
              {exact && libraries.length > allAt ? <span className="hk-pk-chip-for">{fill(copy.allFor, { libraries: libraries.length, n: allAt })}</span> : null}
              {copy.allChips.map((c) => <span key={c}>{fill(c, { libraries: libraries.length, courses: courses(totalCourses) })}</span>)}
            </span>
          </span>
          <span className="hk-pk-allprice">{money(prices.all[every])}<small>{per}</small></span>
          <Dot on={all} />
        </span>
      </label>

      {/* 3. what it comes to */}
      <div className="hk-pk-sum">
        <h3>{copy.summaryTitle}</h3>
        {plan ? <div className="hk-pk-line"><span>{fill(copy.membershipLine, { plan: plan.title })}</span><span>{money(planCents)} {per}</span></div> : null}
        {all ? (
          <div className="hk-pk-line"><span>{copy.allLabel}</span><span>{money(prices.all[every])} {per}</span></div>
        ) : libraries.filter((l) => singles.includes(l.key)).map((l) => (
          <div key={l.key} className="hk-pk-line"><span>{l.label}</span><span>{money(prices.one[every])} {per}</span></div>
        ))}
        {nothing ? <div className="hk-pk-line"><span style={{ color: "rgba(255,255,255,0.55)" }}>{copy.nothing}</span><span /></div> : null}
        <div className="hk-pk-total">
          <span aria-live="polite">
            <strong>{money(total)}</strong> <small>{per}</small>
            {!plan && !nothing ? <small style={{ display: "block", marginTop: "0.15rem" }}>{copy.totalMember}</small> : null}
          </span>
          {/* nothing picked, or Learn not open yet in the app (Learn review 12/15: a visitor made an account and only
              then read "Courses open soon"): the button does nothing */}
          <a
            className="hk-pk-cta"
            href={nothing || !open ? undefined : href}
            role={nothing || !open ? "link" : undefined}
            aria-disabled={nothing || !open || undefined}
            data-hk-event="landing.plan"
            data-hk-tier={picks.join(",") || "none"}
            data-hk-every={every}
            data-hk-action={picked}
            data-hk-where="picker"
          >
            {copy.button}
          </a>
        </div>
        <p className="hk-pk-after">{copy.after}</p>
      </div>
      </>) : null}
    </div>
  );
}

/** the mark of a row or a card: a tick in a box (a library) or in a circle (the membership) */
function Dot({ on, round = false }: { on: boolean; round?: boolean }) {
  return (
    <span className={round ? "hk-pk-dot" : "hk-pk-box"} aria-hidden="true">
      {on ? <svg width="12" height="12" viewBox="0 0 16 16"><path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
    </span>
  );
}

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.18rem" }}>
      <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke={GREEN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
