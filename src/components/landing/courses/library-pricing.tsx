// src/components/landing/courses/library-pricing.tsx
//
// The libraries on /hi/courses: a monthly/yearly switch, one card per library (its courses, its price, "Get this library")
// and the featured "All libraries" card. Checkout happens in the app at /learn/join. The words come from the page
// (src/app/courses), with {tokens} filled in here.
"use client";

import { useState } from "react";
import { fill, money } from "./format";

export type PricingCourse = { slug: string; title: string; cover: string | null };
export type PricingLibrary = { key: string; label: string; about: string; courses: PricingCourse[] };
export type PricingCopy = {
  monthly: string;
  yearly: string;
  yearlyNote: string;
  perMonth: string;
  perYear: string;
  courseOne: string;
  courseMany: string;
  more: string;
  button: string;
  allLabel: string;
  allBadge: string;
  allAbout: string;
  allButton: string;
  /** {library} = the library's name, for a screen reader: seven buttons all named the same told nobody which is which */
  buttonFor: string;
};

type Every = "month" | "year";
type Price = { month: number; year: number };

const GREEN = "#0CB001";
const SHOWN = 4;

function joinUrl(app: string, library: string, every: Every): string {
  return `${app}/learn/join?library=${encodeURIComponent(library)}&every=${every}`;
}

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ flexShrink: 0, marginTop: "0.2rem" }}>
      <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke={GREEN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LibraryPricing({
  app,
  libraries,
  prices,
  copy,
}: {
  app: string;
  libraries: PricingLibrary[];
  prices: { one: Price; all: Price };
  copy: PricingCopy;
}) {
  const [every, setEvery] = useState<Every>("month");
  const per = every === "month" ? copy.perMonth : copy.perYear;
  const save = prices.one.month * 12 - prices.one.year;
  const total = libraries.reduce((n, l) => n + l.courses.length, 0);
  const courses = (n: number) => fill(n === 1 ? copy.courseOne : copy.courseMany, { n });

  return (
    <div>
      <style>{`
        .hk-lp-switch { display: inline-flex; padding: 4px; border-radius: 99px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); }
        .hk-lp-switch button { border: 0; background: none; color: rgba(255,255,255,0.65); font-family: inherit; font-size: 0.92rem; font-weight: 600; padding: 0.55rem 1.4rem; border-radius: 99px; cursor: pointer; }
        .hk-lp-switch button[aria-pressed="true"] { background: #fff; color: #00031C; }
        .hk-lp-grid { margin-top: 2rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 1.1rem; }
        .hk-lp-card { height: 100%; display: flex; flex-direction: column; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); border-radius: 20px; padding: 1.6rem 1.5rem; }
        .hk-lp-card h3 { margin: 0; font-size: 1.2rem; font-weight: 800; letter-spacing: -0.01em; color: #fff; }
        .hk-lp-about { margin: 0.5rem 0 0; font-size: 0.93rem; line-height: 1.6; color: rgba(255,255,255,0.6); }
        .hk-lp-count { margin: 0.9rem 0 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: ${GREEN}; }
        .hk-lp-courses { list-style: none; margin: 0.7rem 0 0; padding: 0; display: flex; flex-direction: column; gap: 0.55rem; }
        .hk-lp-courses li { display: flex; align-items: center; gap: 0.7rem; font-size: 0.9rem; line-height: 1.35; color: rgba(255,255,255,0.82); }
        .hk-lp-thumb { width: 64px; aspect-ratio: 16 / 9; border-radius: 6px; object-fit: cover; flex-shrink: 0; background: linear-gradient(135deg, rgba(12,176,1,0.35), rgba(0,3,28,0.9)); display: block; }
        .hk-lp-more { font-size: 0.85rem; color: rgba(255,255,255,0.5); }
        .hk-lp-price { margin: 1.4rem 0 0; font-size: 2.1rem; font-weight: 800; color: #fff; letter-spacing: -0.02em; }
        .hk-lp-price span { font-size: 0.95rem; font-weight: 600; color: rgba(255,255,255,0.5); letter-spacing: 0; }
        .hk-lp-btn { margin-top: 1.1rem; display: block; text-align: center; border: 1px solid rgba(255,255,255,0.25); color: #fff; padding: 0.8rem 1.5rem; border-radius: 99px; font-size: 0.95rem; font-weight: 700; text-decoration: none; }
        .hk-lp-btn:hover { border-color: rgba(255,255,255,0.5); }
        .hk-lp-all { margin-top: 1.25rem; position: relative; border: 1px solid rgba(12,176,1,0.55); background: rgba(12,176,1,0.07); box-shadow: 0 0 48px rgba(12,176,1,0.14); border-radius: 22px; padding: 2rem 1.75rem; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1.5rem 2.5rem; align-items: center; }
        .hk-lp-badge { position: absolute; top: -0.8rem; left: 1.75rem; background: ${GREEN}; color: #fff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; padding: 0.3rem 0.9rem; border-radius: 99px; }
        .hk-lp-all h3 { margin: 0; font-size: 1.5rem; font-weight: 800; letter-spacing: -0.02em; color: #fff; }
        .hk-lp-all-list { list-style: none; margin: 1rem 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; }
        .hk-lp-all-list li { display: flex; gap: 0.45rem; font-size: 0.9rem; color: rgba(255,255,255,0.82); }
        .hk-lp-all-buy { text-align: center; min-width: 240px; }
        .hk-lp-all-buy .hk-lp-price { margin: 0; font-size: 2.5rem; }
        .hk-lp-cta { margin-top: 1rem; display: block; text-align: center; background: ${GREEN}; color: #fff; padding: 0.9rem 2rem; border-radius: 99px; font-size: 1rem; font-weight: 700; text-decoration: none; box-shadow: 0 0 32px rgba(12,176,1,0.35); }
        @media (max-width: 760px) {
          .hk-lp-all { grid-template-columns: 1fr; padding: 2rem 1.4rem 1.6rem; }
          .hk-lp-all-buy { min-width: 0; text-align: left; }
        }
      `}</style>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "0.75rem 1rem" }}>
        <div className="hk-lp-switch" role="group" aria-label={`${copy.monthly} / ${copy.yearly}`}>
          <button type="button" aria-pressed={every === "month"} onClick={() => setEvery("month")}>{copy.monthly}</button>
          <button type="button" aria-pressed={every === "year"} onClick={() => setEvery("year")}>{copy.yearly}</button>
        </div>
        {save > 0 ? (
          <span style={{ fontSize: "0.88rem", color: "rgba(255,255,255,0.55)" }}>{fill(copy.yearlyNote, { save: money(save) })}</span>
        ) : null}
      </div>

      <div className="hk-lp-grid">
        {libraries.map((l) => {
          const extra = l.courses.length - SHOWN;
          return (
            <div key={l.key} className="hk-lp-card">
              <h3>{l.label}</h3>
              {l.about ? <p className="hk-lp-about">{l.about}</p> : null}
              <p className="hk-lp-count">{courses(l.courses.length)}</p>
              <ul className="hk-lp-courses">
                {l.courses.slice(0, SHOWN).map((c) => (
                  <li key={c.slug}>
                    {c.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="hk-lp-thumb" src={c.cover} alt="" loading="lazy" decoding="async" width={64} height={36} />
                    ) : (
                      <span className="hk-lp-thumb" aria-hidden="true" />
                    )}
                    <span>{c.title}</span>
                  </li>
                ))}
                {extra > 0 ? <li className="hk-lp-more">{fill(copy.more, { n: extra })}</li> : null}
              </ul>
              <div style={{ marginTop: "auto" }}>
                <p className="hk-lp-price">
                  {money(prices.one[every])}
                  <span> {per}</span>
                </p>
                <a className="hk-lp-btn" href={joinUrl(app, l.key, every)} aria-label={fill(copy.buttonFor, { library: l.label })} data-hk-event="landing.plan" data-hk-tier={l.key} data-hk-every={every}>{copy.button}</a>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hk-lp-all">
        <span className="hk-lp-badge">{copy.allBadge}</span>
        <div>
          <h3>{copy.allLabel}</h3>
          <p className="hk-lp-about" style={{ fontSize: "1rem" }}>
            {fill(copy.allAbout, { libraries: libraries.length, courses: courses(total) })}
          </p>
          <ul className="hk-lp-all-list">
            {libraries.map((l) => (
              <li key={l.key}>
                <Check />
                {l.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="hk-lp-all-buy">
          <p className="hk-lp-price">
            {money(prices.all[every])}
            <span> {per}</span>
          </p>
          <a className="hk-lp-cta" href={joinUrl(app, "all", every)} data-hk-event="landing.plan" data-hk-tier="all" data-hk-every={every}>{copy.allButton}</a>
        </div>
      </div>
    </div>
  );
}
