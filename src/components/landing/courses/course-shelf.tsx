// src/components/landing/courses/course-shelf.tsx
//
// A library's courses on its panel on /hi/courses: six at a time, with a left and a right button (or a swipe) to the
// next six (John 12/14, with pictures of mindvalley.com's pathway on a phone: "max 6 viewable with a scroll over left
// right"). Six is two across by three down on a phone and three across by two down on a wide screen. Every library's
// panel is then about the same height whatever its count of courses, where a library of eleven ran four rows deep.
//
// The six are a page; the pages sit side by side in a strip that scrolls sideways and stops on a page. The buttons
// only move the strip, so a swipe, a trackpad and the buttons all agree. A library of six or fewer has no buttons.
// The classes are the page's (its <style>).
"use client";

import { useEffect, useRef, useState } from "react";

export type ShelfCourse = { slug: string; title: string; cover: string | null };
/** {library} = the library's name: what a screen reader hears for the two buttons */
export type ShelfCopy = { earlier: string; more: string };

const PER_PAGE = 6;

export function CourseShelf({ courses, library, copy }: { courses: ShelfCourse[]; library: string; copy: ShelfCopy }) {
  const pages: ShelfCourse[][] = [];
  for (let i = 0; i < courses.length; i += PER_PAGE) pages.push(courses.slice(i, i + PER_PAGE));
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  // the page the strip is on, however it got there
  useEffect(() => {
    const el = strip.current;
    if (!el || pages.length < 2) return;
    const read = () => {
      let near = 0;
      Array.from(el.children).forEach((page, i) => {
        if (Math.abs((page as HTMLElement).offsetLeft - el.scrollLeft) < Math.abs((el.children[near] as HTMLElement).offsetLeft - el.scrollLeft)) near = i;
      });
      setAt(near);
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    return () => el.removeEventListener("scroll", read);
  }, [pages.length]);

  const go = (to: number) => {
    const el = strip.current;
    const page = el?.children[to] as HTMLElement | undefined;
    if (!el || !page) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: page.offsetLeft, behavior: calm ? "auto" : "smooth" });
  };
  const name = (words: string) => words.replace("{library}", library);

  return (
    <div className="hk-cs-shelf-box">
      <div ref={strip} className="hk-cs-shelf-strip">
        {pages.map((page, i) => (
          <ul key={page[0].slug} className="hk-cs-shelf" aria-hidden={pages.length > 1 && i !== at ? true : undefined}>
            {page.map((c) => (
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
      {pages.length > 1 && (
        <div className="hk-cs-shelf-nav">
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label={name(copy.earlier)}>
            <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 L5 8 L10 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" onClick={() => go(at + 1)} disabled={at === pages.length - 1} aria-label={name(copy.more)}>
            <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3 L11 8 L6 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
