// src/components/landing/courses/course-shelf.tsx
//
// A library's courses on its panel on /hi/courses, a page at a time, with a left and a right button (or a swipe) to
// the next page. On a phone a page is six, two across by three down (John 12/14, with pictures of mindvalley.com's
// pathway on a phone: "max 6 viewable with a scroll over left right"); on a wide screen it is twelve, three across
// by four down (John 12/14, of the six he then saw there: "this was only for mobile - desktop should be 12").
//
// The courses are drawn in sixes, two sixes to a twelve. Which of the two is a page is the style sheet's choice, by
// the width of the screen (the page's <style>: on a phone the twelve gives way to its two sixes), so the server and
// the browser draw the same thing and nothing moves as the page wakes. This only reads where the strip is, by its
// own width, and moves it: a swipe, a trackpad and the buttons all agree. Where there is one page there are no
// buttons: for six or fewer everywhere, and for twelve or fewer on a wide screen (`data-wide`, read by the style sheet).
"use client";

import { useEffect, useRef, useState } from "react";

export type ShelfCourse = { slug: string; title: string; cover: string | null };
/** {library} = the library's name: what a screen reader hears for the two buttons */
export type ShelfCopy = { earlier: string; more: string };

const SIX = 6;

/** how far apart two pages of the strip start */
function stepOf(el: HTMLElement): number {
  return el.clientWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
}

export function CourseShelf({ courses, library, copy }: { courses: ShelfCourse[]; library: string; copy: ShelfCopy }) {
  const sixes: ShelfCourse[][] = [];
  for (let i = 0; i < courses.length; i += SIX) sixes.push(courses.slice(i, i + SIX));
  const twelves: ShelfCourse[][][] = [];
  for (let i = 0; i < sixes.length; i += 2) twelves.push(sixes.slice(i, i + 2));

  const strip = useRef<HTMLDivElement>(null);
  // until the strip has been measured: a phone's count of pages, at the first of them
  const [at, setAt] = useState(0);
  const [count, setCount] = useState(sixes.length);
  /** which sixes are in view (null until measured): the others are kept from a screen reader */
  const [seen, setSeen] = useState<boolean[] | null>(null);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const read = () => {
      const step = stepOf(el);
      if (step <= 0) return;
      const pages = Math.max(1, Math.round((el.scrollWidth + step - el.clientWidth) / step));
      setCount(pages);
      setAt(Math.min(pages - 1, Math.max(0, Math.round(el.scrollLeft / step))));
      const box = el.getBoundingClientRect();
      setSeen(Array.from(el.querySelectorAll<HTMLElement>(".hk-cs-shelf")).map((six) => {
        const r = six.getBoundingClientRect();
        return r.right > box.left + 1 && r.left < box.right - 1;
      }));
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    const sizes = new ResizeObserver(read);
    sizes.observe(el);
    return () => { el.removeEventListener("scroll", read); sizes.disconnect(); };
  }, [courses.length]);

  const go = (to: number) => {
    const el = strip.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: to * stepOf(el), behavior: calm ? "auto" : "smooth" });
  };
  const name = (words: string) => words.replace("{library}", library);

  return (
    <div className="hk-cs-shelf-box">
      <div ref={strip} className="hk-cs-shelf-strip">
        {twelves.map((twelve, t) => (
          <div key={twelve[0][0].slug} className="hk-cs-shelf-page">
            {twelve.map((six, s) => (
              <ul key={six[0].slug} className="hk-cs-shelf" aria-hidden={seen && seen[t * 2 + s] === false ? true : undefined}>
                {six.map((c) => (
                  <li key={c.slug}>
                    {c.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="hk-cs-shelf-pic" src={c.cover} alt={c.title} loading="lazy" decoding="async" width={320} height={180} />
                    ) : (
                      <span className="hk-cs-shelf-pic hk-cs-shelf-none">{c.title}</span>
                    )}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
      {sixes.length > 1 && (
        <div className="hk-cs-shelf-nav" data-wide={twelves.length > 1}>
          <button type="button" onClick={() => go(at - 1)} disabled={at <= 0} aria-label={name(copy.earlier)}>
            <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 L5 8 L10 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" onClick={() => go(at + 1)} disabled={at >= count - 1} aria-label={name(copy.more)}>
            <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3 L11 8 L6 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
