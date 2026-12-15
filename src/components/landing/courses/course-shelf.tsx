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
//
// A course's picture grows in its place when the pointer rests on it, or when it is pressed (John 12/14, with a
// picture of peacocktv.com's rows: "have these clickable to magnify the thumbnail and can go left and right - I
// don't think we should do a full lightbox"; "something like when you roll over these show thumbnails and it pops a
// video up - we should just magnify the thumbnail"). It is the picture alone, twice as wide, over its neighbours,
// with a button on each side to the course before and the course after; the page behind it is not covered or dimmed.
// Rolled over, it goes when the pointer leaves. Pressed, it stays until it is pressed again, something else is
// pressed, or Esc. A course the app gives a preview for plays the start of its first video in the grown picture,
// without sound until its sound button is pressed, for a minute ("for Meditation Foundations - lets do a test and
// add the first min of the intro like the peacock video sample does").
"use client";

import { useEffect, useRef, useState } from "react";

/** `preview`: the address of the start of the course's first video, for the few courses that have one */
export type ShelfCourse = { slug: string; title: string; cover: string | null; preview: string | null };
/** what a screen reader hears for the buttons. {library} = the library's name. */
export type ShelfCopy = { earlier: string; more: string; before: string; after: string; soundOn: string; soundOff: string };

const SIX = 6;
/** how long the pointer rests on a picture before it grows (ms) */
const REST = 400;
/** how much of a course's first video a preview plays (seconds) */
const PREVIEW_SECONDS = 60;

/** how far apart two pages of the strip start */
function stepOf(el: HTMLElement): number {
  return el.clientWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
}

/** where the grown picture sits in the shelf's box, and the point it grows from (so it starts on the small one) */
type Spot = { left: number; top: number; width: number; scale: number; fromX: number; fromY: number };
type Grown = { at: number; pinned: boolean; spot: Spot };

/** which course's small picture is at a point of the window, under whatever is drawn over it; -1 for none */
function courseAt(frame: HTMLElement | null, point: { x: number; y: number } | null): number {
  if (!frame || !point) return -1;
  for (const el of document.elementsFromPoint(point.x, point.y)) {
    const button = el.closest(".hk-cs-shelf-btn");
    if (button instanceof HTMLElement && frame.contains(button)) return Number(button.dataset.at ?? -1);
  }
  return -1;
}

const between = (v: number, low: number, high: number): number => Math.min(Math.max(v, low), Math.max(low, high));

/** The start of a course's first video, over the grown picture: it waits for the picture to finish growing, shows
 *  once it has frames, and gives the picture back after a minute or if it cannot play. Its address is given to the
 *  video here and taken away when the picture closes, so nothing goes on loading behind the page. */
function Preview({ src, copy }: { src: string; copy: ShelfCopy }) {
  const video = useRef<HTMLVideoElement>(null);
  const [showing, setShowing] = useState(false);
  const [sound, setSound] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    v.src = src;
    const start = window.setTimeout(() => { v.play().catch(() => {}); }, 450);
    return () => { window.clearTimeout(start); v.pause(); v.removeAttribute("src"); v.load(); };
  }, [src]);

  /** the minute is over, or it cannot play: the file is let go of at once (the picture may stay open a long time) */
  const end = (v: HTMLVideoElement) => {
    if (!v.getAttribute("src")) return;
    v.pause();
    v.removeAttribute("src");
    v.load();
    setOver(true);
  };

  if (over) return null;
  return (
    <>
      <video ref={video} muted playsInline preload="none" data-on={showing} aria-hidden="true" tabIndex={-1}
        onPlaying={() => setShowing(true)}
        onTimeUpdate={(e) => { if (e.currentTarget.currentTime >= PREVIEW_SECONDS) end(e.currentTarget); }}
        onEnded={(e) => end(e.currentTarget)}
        onError={(e) => end(e.currentTarget)} />
      {showing && (
        <button type="button" className="hk-cs-zoom-sound" aria-label={sound ? copy.soundOff : copy.soundOn}
          onClick={(e) => {
            e.stopPropagation();
            if (video.current) video.current.muted = sound;
            setSound(!sound);
          }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
            {sound ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
          </svg>
        </button>
      )}
    </>
  );
}

export function CourseShelf({ courses, library, copy }: { courses: ShelfCourse[]; library: string; copy: ShelfCopy }) {
  const sixes: ShelfCourse[][] = [];
  for (let i = 0; i < courses.length; i += SIX) sixes.push(courses.slice(i, i + SIX));
  const twelves: ShelfCourse[][][] = [];
  for (let i = 0; i < sixes.length; i += 2) twelves.push(sixes.slice(i, i + 2));

  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  // until the strip has been measured: a phone's count of pages, at the first of them
  const [at, setAt] = useState(0);
  const [count, setCount] = useState(sixes.length);
  /** which sixes are in view (null until measured): the others are kept from a screen reader */
  const [seen, setSeen] = useState<boolean[] | null>(null);
  /** the course whose picture is grown, or none */
  const [grown, setGrown] = useState<Grown | null>(null);
  const rest = useRef<number | null>(null);
  /** the strip has just been moved by this, to bring a course's page into view: not a swipe, so the grown picture
   *  stays (held for half a second: settling on the page can take the strip more than one step) */
  const moved = useRef(false);
  const settle = useRef<number | null>(null);
  /** where the mouse was last seen over the shelf */
  const point = useRef<{ x: number; y: number } | null>(null);
  /** a grown picture was just closed by a press or Esc with the pointer still on this course's small picture
   *  (it had been under the grown one): that one must not grow again until the pointer has left it */
  const quiet = useRef(-1);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const read = () => {
      const step = stepOf(el);
      if (step <= 0) return;
      const pages = Math.max(1, Math.round((el.scrollWidth + step - el.clientWidth) / step));
      setCount(pages);
      setAt(Math.min(pages - 1, Math.max(0, Math.round(el.scrollLeft / step))));
      const edge = el.getBoundingClientRect();
      setSeen(Array.from(el.querySelectorAll<HTMLElement>(".hk-cs-shelf")).map((six) => {
        const r = six.getBoundingClientRect();
        return r.right > edge.left + 1 && r.left < edge.right - 1;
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

  const small = (i: number) => box.current?.querySelector<HTMLElement>(`[data-at="${i}"]`) ?? null;

  /** where course i's grown picture goes: twice its width (the whole shelf on a phone), centred on the small one
   *  and kept inside the shelf's box */
  const spotOf = (i: number): Spot | null => {
    const frame = box.current, thumb = small(i);
    if (!frame || !thumb) return null;
    const b = frame.getBoundingClientRect(), t = thumb.getBoundingClientRect();
    if (t.width <= 0 || b.width <= 0) return null;
    const gap = parseFloat(getComputedStyle(thumb.closest(".hk-cs-shelf") ?? thumb).columnGap) || 0;
    const width = Math.min(b.width, t.width * 2 + gap);
    const height = width * (t.height / t.width);
    const left = between(t.left - b.left + t.width / 2 - width / 2, 0, b.width - width);
    const middle = t.top - b.top + t.height / 2 - height / 2;
    const top = height <= b.height ? between(middle, 0, b.height - height) : middle;
    const scale = Math.min(0.98, t.width / width);
    return { left, top, width, scale, fromX: (t.left - b.left - left) / (1 - scale), fromY: (t.top - b.top - top) / (1 - scale) };
  };

  const stopRest = () => {
    if (rest.current != null) window.clearTimeout(rest.current);
    rest.current = null;
  };

  /** grow course i's picture; `pinned` = it was pressed, so it stays when the pointer leaves */
  const show = (i: number, pinned: boolean) => {
    stopRest();
    const el = strip.current, thumb = small(i);
    if (!el || !thumb) return;
    // its page of the strip first, at once, when it is on another (for a press: resting the pointer moves nothing)
    const six = thumb.closest<HTMLElement>(".hk-cs-shelf");
    if (six) {
      const edge = el.getBoundingClientRect(), r = six.getBoundingClientRect();
      if (r.left < edge.left - 1 || r.right > edge.right + 1) {
        if (!pinned) return;
        moved.current = true;
        if (settle.current != null) window.clearTimeout(settle.current);
        settle.current = window.setTimeout(() => { moved.current = false; }, 500);
        el.scrollTo({ left: el.scrollLeft + r.left - edge.left, behavior: "auto" });
      }
    }
    const spot = spotOf(i);
    if (!spot) return;
    // a rolled-over picture never takes the place of a pressed one
    setGrown((now) => (!pinned && now?.pinned ? now : { at: i, pinned, spot }));
  };

  /** put the grown picture back; the keys go back to the small one if the grown one had them */
  const hide = () => {
    stopRest();
    const back = grown && card.current?.contains(document.activeElement) ? small(grown.at) : null;
    quiet.current = courseAt(box.current, point.current);
    setGrown(null);
    back?.focus({ preventScroll: true });
  };

  const shownAt = grown?.at ?? -1;
  const pinned = grown?.pinned ?? false;

  // a pressed picture takes the keys (left, right, Esc), and keeps them as it moves to the course before or after
  useEffect(() => {
    if (shownAt >= 0 && pinned && !card.current?.contains(document.activeElement)) card.current?.focus({ preventScroll: true });
  }, [shownAt, pinned]);

  useEffect(() => {
    if (shownAt < 0) return;
    const frame = box.current, el = strip.current;
    if (!frame || !el) return;
    const inside = (target: EventTarget | null) => target instanceof Node && !!card.current?.contains(target);
    const close = () => {
      const back = inside(document.activeElement) ? frame.querySelector<HTMLElement>(`[data-at="${shownAt}"]`) : null;
      setGrown(null);
      back?.focus({ preventScroll: true });
    };
    // rolled over: gone when the pointer is on neither the grown picture nor the small one under it
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") point.current = { x: e.clientX, y: e.clientY };
      if (pinned || e.pointerType !== "mouse" || inside(e.target)) return;
      const thumb = frame.querySelector(`[data-at="${shownAt}"]`);
      if (!(e.target instanceof Node && thumb?.contains(e.target))) close();
    };
    // pressed: gone when anything else is pressed (another course's picture answers for itself)
    const onDown = (e: PointerEvent) => {
      if (!pinned || inside(e.target)) return;
      if (e.target instanceof Element && frame.contains(e.target) && e.target.closest(".hk-cs-shelf-btn")) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        quiet.current = courseAt(frame, point.current);
        close();
      } else if (inside(document.activeElement) && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        // only while the grown picture has the keys: elsewhere on the page they are the page's
        const to = shownAt + (e.key === "ArrowLeft" ? -1 : 1);
        if (to < 0 || to >= courses.length) return;
        e.preventDefault();
        frame.querySelector<HTMLElement>(e.key === "ArrowLeft" ? ".hk-cs-zoom-before" : ".hk-cs-zoom-after")?.click();
      }
    };
    // a swipe of the strip takes the small picture away from under it
    const onStrip = () => { if (!moved.current) close(); };
    // rolled over: also gone when the page is scrolled, or the pointer leaves the window
    const onPage = () => { if (!pinned) close(); };
    // the shelf changed width (the window, or the phone turned): it would sit in the wrong place
    let width = frame.clientWidth;
    const sizes = new ResizeObserver(() => {
      if (Math.abs(frame.clientWidth - width) < 1) return;
      width = frame.clientWidth;
      close();
    });
    sizes.observe(frame);
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    el.addEventListener("scroll", onStrip, { passive: true });
    window.addEventListener("scroll", onPage, { passive: true });
    document.documentElement.addEventListener("mouseleave", onPage);
    return () => {
      document.documentElement.removeEventListener("mouseleave", onPage);
      sizes.disconnect();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      el.removeEventListener("scroll", onStrip);
      window.removeEventListener("scroll", onPage);
    };
  }, [shownAt, pinned, courses.length]);

  useEffect(() => () => {
    stopRest();
    if (settle.current != null) window.clearTimeout(settle.current);
  }, []);

  const shown = grown ? courses[grown.at] : null;

  return (
    <div ref={box} className="hk-cs-shelf-box">
      <div ref={strip} className="hk-cs-shelf-strip">
        {twelves.map((twelve, t) => (
          <div key={twelve[0][0].slug} className="hk-cs-shelf-page">
            {twelve.map((six, s) => {
              const away = !!seen && seen[t * 2 + s] === false;
              return (
                <ul key={six[0].slug} className="hk-cs-shelf" aria-hidden={away ? true : undefined}>
                  {six.map((c, k) => {
                    const i = (t * 2 + s) * SIX + k;
                    return (
                      <li key={c.slug}>
                        <button type="button" className="hk-cs-shelf-btn" data-at={i} tabIndex={away ? -1 : undefined}
                          aria-expanded={grown?.at === i}
                          onClick={() => (grown?.at === i && grown.pinned ? hide() : show(i, true))}
                          onPointerEnter={(e) => {
                            if (e.pointerType !== "mouse") return;
                            point.current = { x: e.clientX, y: e.clientY };
                            if (quiet.current === i) return;
                            stopRest();
                            rest.current = window.setTimeout(() => show(i, false), REST);
                          }}
                          onPointerLeave={() => {
                            stopRest();
                            if (quiet.current === i) quiet.current = -1;
                          }}>
                          {c.cover ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img className="hk-cs-shelf-pic" src={c.cover} alt={c.title} loading="lazy" decoding="async" width={320} height={180} />
                          ) : (
                            <span className="hk-cs-shelf-pic hk-cs-shelf-none">{c.title}</span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              );
            })}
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
      {grown && shown && (
        <div ref={card} className="hk-cs-zoom" role="dialog" aria-label={shown.title} tabIndex={-1} data-pinned={grown.pinned}
          onBlur={(e) => { if (grown.pinned && e.relatedTarget instanceof Node && !e.currentTarget.contains(e.relatedTarget)) setGrown(null); }}
          style={{ left: grown.spot.left, top: grown.spot.top, width: grown.spot.width, transformOrigin: `${grown.spot.fromX}px ${grown.spot.fromY}px`, "--from": grown.spot.scale } as React.CSSProperties}
          onClick={(e) => {
            if ((e.nativeEvent as PointerEvent).pointerType === "mouse") point.current = { x: e.clientX, y: e.clientY };
            if (grown.pinned) hide();
            else setGrown({ ...grown, pinned: true });
          }}>
          {shown.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={shown.slug} src={shown.cover} alt="" decoding="async" />
          ) : (
            <span className="hk-cs-shelf-none">{shown.title}</span>
          )}
          {shown.preview ? <Preview key={shown.slug} src={shown.preview} copy={copy} /> : null}
          <button type="button" className="hk-cs-zoom-go hk-cs-zoom-before" disabled={grown.at <= 0} aria-label={copy.before}
            onClick={(e) => { e.stopPropagation(); show(grown.at - 1, true); }}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 L5 8 L10 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="hk-cs-zoom-go hk-cs-zoom-after" disabled={grown.at >= courses.length - 1} aria-label={copy.after}
            onClick={(e) => { e.stopPropagation(); show(grown.at + 1, true); }}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3 L11 8 L6 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
