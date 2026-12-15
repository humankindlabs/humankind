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
// A course's picture grows in its place when the pointer rests on it (John 12/14, with a picture of peacocktv.com's
// rows: "something like when you roll over these show thumbnails and it pops a video up - we should just magnify the
// thumbnail"; "I don't think we should do a full lightbox"). It is the picture alone, twice as wide, over its
// neighbours; the page behind it is not covered or dimmed. Rolling over is the only way to it: for half a day a
// press opened it too, with a button to the course before and after, and John took those out ("remove the left
// right option and just active the with a hover"; "remove the clickable option and the magnify glass tool - we
// should just offer the hover option"). So a phone, which has no pointer to rest, shows the pictures as they are.
//
// It moves as peacocktv.com's does, measured there in Chrome ("test the over effect in chrome - it is smooth we
// should mimic this"): the pointer rests 0.3 s, the picture grows over 0.35 s (ease) from where the small one sits;
// when the pointer leaves it holds 0.4 s, then shrinks back over 0.35 s, and coming back within that time grows it
// again from wherever it has got to. The timing is the style sheet's (.hk-cs-zoom in the page's <style>): this adds
// the grown picture small, lets it be drawn, then marks it open, and takes it away once it has shrunk. Each picture
// grows and shrinks on its own, so going from one straight to its neighbour shows one settling as the other rises;
// the one asked for last is drawn over the others.
//
// A course the app gives a preview for plays it in the grown picture ("for Meditation Foundations - lets do a test
// and add the first min of the intro like the peacock video sample does"), with its sound on where the browser
// allows it ("auto have the sound on") and a button to turn it off. The preview is a small copy of the course's
// intro, which says what the course is and ends "Let's get started." ("that should be what is popping in the viewer").
"use client";

import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";

/** `preview`: the address of a small copy of the course's intro, for the courses that have one */
export type ShelfCourse = { slug: string; title: string; cover: string | null; preview: string | null };
/** what a screen reader hears for the buttons. {library} = the library's name. */
export type ShelfCopy = { earlier: string; more: string; soundOn: string; soundOff: string };

const SIX = 6;
/** how long the pointer rests on a picture before it grows (ms): peacocktv.com's */
const REST = 300;
/** from the pointer leaving a grown picture to the picture being taken away (ms): the style sheet's 0.4 s hold and
 *  0.35 s shrink, and one frame over */
const GONE = 770;
/** a preview never plays longer than this, whatever its file holds (seconds): a course's intro is about a minute */
const PREVIEW_SECONDS = 90;
/** Starting a preview sooner (John 12/15: "can we make the video popup start quicker - it seem like it is taking a min
 *  to load"). Measured on the page that day, from the pointer landing on a picture to the preview playing: 0.8 s, and
 *  then the file itself opens with 0.6 s coming up from black and 0.3 s more before the first word. Three things:
 *  the file is asked for as the picture starts to grow, not after it has grown (`PLAY_AFTER`, once 350 ms with nothing
 *  fetched until then); it starts past its own way up from black (`PREVIEW_FROM`, a media fragment: every intro is
 *  0.6 s of fade and speaks from 0.9 s); and the page reaches the previews' server before the first roll-over. */
const PLAY_AFTER = 150;
const PREVIEW_FROM = "#t=0.6";
/** The widths a preview has smaller copies at, beside its 1280 file: `<name>-480.mp4`, `<name>-640.mp4` (the app's
 *  rules.ts PREVIEW_SIZES). The one nearest the size the picture is shown at is played: a browser shrinking 1280 to
 *  the 405 a grown picture is wide left the thin letters jagged (John 12/14: "y does the text look pixelated - let
 *  get that fixed - this is a selling page so it needs to look clean"). */
const PREVIEW_SIZES = [480, 640];
/** the copy of a preview for a picture this wide on this screen (the 1280 file when no smaller one is enough) */
function copyFor(src: string, width: number): string {
  const need = width * (window.devicePixelRatio || 1);
  const size = PREVIEW_SIZES.find((s) => need <= s * 1.05);
  return size ? src.replace(/\.mp4$/, `-${size}.mp4`) : src;
}

/** how far apart two pages of the strip start */
function stepOf(el: HTMLElement): number {
  return el.clientWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
}

/** where the grown picture sits in the shelf's box, and the point it grows from (so it starts on the small one) */
type Spot = { left: number; top: number; width: number; height: number; scale: number; scaleY: number; fromX: number; fromY: number };
/** a grown picture: `open` = at its full size (or on its way there); not open = small, or on its way back.
 *  `over` = how lately it was last asked for: the latest is drawn over the others. */
type Grown = { at: number; spot: Spot; open: boolean; over: number };

const between = (v: number, low: number, high: number): number => Math.min(Math.max(v, low), Math.max(low, high));

/** Whether previews play with their sound on. On from the start (John 12/14: "auto have the sound on"); the visitor's
 *  own press of a preview's sound button is kept for the rest of their time on the page. */
let wantSound = true;

/** A course's preview, over the grown picture: it starts once the picture has grown, shows once it has frames, and
 *  gives the picture back when it ends or cannot play. Its address is given to the video here and taken away when
 *  it is done, so nothing goes on loading behind the page.
 *
 *  It plays with its sound on where the browser lets it. A browser plays sound only for a visitor who has already
 *  pressed, tapped or typed something on the page (rolling over is not enough), so where it refuses, the preview
 *  plays without sound, with its sound button showing so, and the next one tries again. `open`: the picture is at
 *  its full size; while it is on its way back the sound fades with it (and comes back if the pointer does). */
function Preview({ src, width, copy, open }: { src: string; width: number; copy: ShelfCopy; open: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [showing, setShowing] = useState(false);
  const [sound, setSound] = useState(wantSound);
  const [over, setOver] = useState(false);

  /** play, with its sound on if that is wanted and allowed, without it if not */
  const play = (v: HTMLVideoElement) => {
    v.play().catch(() => {
      if (v.muted || !v.getAttribute("src")) return;
      v.muted = true;
      setSound(false);
      v.play().catch(() => {});
    });
  };

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = !wantSound;
    v.preload = "auto";
    v.src = copyFor(src, width) + PREVIEW_FROM;
    const start = window.setTimeout(() => play(v), PLAY_AFTER);
    return () => { window.clearTimeout(start); v.pause(); v.removeAttribute("src"); v.load(); };
    // `play` only reads the video it is handed
  }, [src, width]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const to = open ? 1 : 0;
    const step = window.setInterval(() => {
      const next = to > v.volume ? Math.min(to, v.volume + 0.1) : Math.max(to, v.volume - 0.1);
      v.volume = next;
      if (next === to) window.clearInterval(step);
    }, 40);
    return () => window.clearInterval(step);
  }, [open]);

  /** it is over, or it cannot play: the file is let go of at once */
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
      <video ref={video} playsInline preload="none" data-on={showing} aria-hidden="true" tabIndex={-1}
        onPlaying={() => setShowing(true)}
        onTimeUpdate={(e) => { if (e.currentTarget.currentTime >= PREVIEW_SECONDS) end(e.currentTarget); }}
        onEnded={(e) => end(e.currentTarget)}
        onError={(e) => {
          // a smaller copy that is not there: the 1280 file, which every preview has
          const v = e.currentTarget, now = v.getAttribute("src");
          if (now && !now.startsWith(src)) { v.src = src + PREVIEW_FROM; play(v); } else end(v);
        }} />
      {showing && (
        <button type="button" className="hk-cs-zoom-sound" aria-label={sound ? copy.soundOff : copy.soundOn}
          onClick={() => {
            wantSound = !sound;
            if (video.current) video.current.muted = sound;
            setSound(!sound);
          }}>
          {/* a speaker in outline with its two waves, and a line through it when the sound is off, as on
              peacocktv.com's cards (John 12/14, with a picture of theirs: "change the speaker view icon to look more
              like this"). The line is drawn twice: first wider in the button's own colour, so it parts the speaker. */}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11.5 5.5 7 9H3.5v6H7l4.5 3.5z" />
            <path d="M15 9.3a4 4 0 0 1 0 5.4M17.7 6.6a7.8 7.8 0 0 1 0 10.8" />
            {!sound && <><path d="M4.5 19.5 19.5 4.5" strokeWidth="5" style={{ stroke: "var(--bg)" }} /><path d="M4.5 19.5 19.5 4.5" /></>}
          </svg>
        </button>
      )}
    </>
  );
}

/** One grown picture. It is added small, on the small one; once the browser has been made to work that out it says
 *  so (`drawn`), and only then is it marked open, so the style sheet always has somewhere to grow it from, however
 *  busy the page is. Its preview plays for as long as it is there: through the hold and the way back, so coming
 *  back to it does not start the preview again. */
function GrownPicture({ course, grown, copy, drawn }: { course: ShelfCourse; grown: Grown; copy: ShelfCopy; drawn: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    el.current?.getBoundingClientRect();
    const frame = requestAnimationFrame(drawn);
    return () => cancelAnimationFrame(frame);
    // once, when it is added: `drawn` is a new function at every drawing of the shelf, and does the same thing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { spot } = grown;
  return (
    <div ref={el} className="hk-cs-zoom" data-for={grown.at} data-open={grown.open}
      style={{ left: spot.left, top: spot.top, width: spot.width, height: spot.height, zIndex: grown.over, transformOrigin: `${spot.fromX}px ${spot.fromY}px`, "--from": spot.scale, "--from-y": spot.scaleY } as React.CSSProperties}>
      <div className="hk-cs-zoom-in">
        {course.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={course.cover} alt="" decoding="async" />
        ) : (
          <span className="hk-cs-shelf-none">{course.title}</span>
        )}
        {course.preview ? <Preview src={course.preview} width={spot.width} copy={copy} open={grown.open} /> : null}
      </div>
    </div>
  );
}

export function CourseShelf({ courses, library, copy }: { courses: ShelfCourse[]; library: string; copy: ShelfCopy }) {
  const sixes: ShelfCourse[][] = [];
  for (let i = 0; i < courses.length; i += SIX) sixes.push(courses.slice(i, i + SIX));
  const twelves: ShelfCourse[][][] = [];
  for (let i = 0; i < sixes.length; i += 2) twelves.push(sixes.slice(i, i + 2));

  // the previews' server is reached while the page is still being read, so the first roll-over does not wait for it
  const first = courses.find((c) => c.preview)?.preview;
  if (first) preconnect(new URL(first).origin);

  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  // until the strip has been measured: a phone's count of pages, at the first of them
  const [at, setAt] = useState(0);
  const [count, setCount] = useState(sixes.length);
  /** which sixes are in view (null until measured): the others are kept from a screen reader */
  const [seen, setSeen] = useState<boolean[] | null>(null);
  /** the pictures that are grown, growing or shrinking */
  const [grown, setGrown] = useState<Grown[]>([]);
  /** the wait before the picture under the pointer grows */
  const rest = useRef<number | null>(null);
  /** for each picture on its way back: the wait until it is taken away */
  const going = useRef(new Map<number, number>());
  /** where the mouse was last seen */
  const point = useRef<{ x: number; y: number } | null>(null);
  /** counts the askings, for `over` */
  const asked = useRef(0);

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

  /** where course i's grown picture goes: two pictures wide and two tall with the space between them, so at an edge
   *  of the shelf it covers four pictures exactly (at the picture's own shape it left a sliver of the row under it
   *  showing); centred on the small one and kept inside the shelf's box; null when the small one is not in view */
  const spotOf = (i: number): Spot | null => {
    const frame = box.current, el = strip.current;
    const thumb = frame?.querySelector<HTMLElement>(`[data-at="${i}"]`);
    if (!frame || !el || !thumb) return null;
    const b = frame.getBoundingClientRect(), t = thumb.getBoundingClientRect(), edge = el.getBoundingClientRect();
    if (t.width <= 0 || b.width <= 0 || t.left < edge.left - 1 || t.right > edge.right + 1) return null;
    const shelf = getComputedStyle(thumb.closest(".hk-cs-shelf") ?? thumb);
    const gap = parseFloat(shelf.columnGap) || 0, rowGap = parseFloat(shelf.rowGap) || 0;
    const width = Math.min(b.width, t.width * 2 + gap);
    const height = width < t.width * 2 + gap ? width * (t.height / t.width) : t.height * 2 + rowGap;
    const left = between(t.left - b.left + t.width / 2 - width / 2, 0, b.width - width);
    const middle = t.top - b.top + t.height / 2 - height / 2;
    const top = height <= b.height ? between(middle, 0, b.height - height) : middle;
    const scale = Math.min(0.98, t.width / width), scaleY = Math.min(0.98, t.height / height);
    return { left, top, width, height, scale, scaleY, fromX: (t.left - b.left - left) / (1 - scale), fromY: (t.top - b.top - top) / (1 - scaleY) };
  };

  const stopRest = () => {
    if (rest.current != null) window.clearTimeout(rest.current);
    rest.current = null;
  };
  /** course i's grown picture, if it is on the page */
  const pictureOf = (i: number) => box.current?.querySelector<HTMLElement>(`.hk-cs-zoom[data-for="${i}"]`) ?? null;
  /** whether the pointer, where it was last seen, is on course i's grown picture */
  const pointerOn = (i: number): boolean => {
    const p = point.current, picture = pictureOf(i);
    return !!p && !!picture && picture.contains(document.elementFromPoint(p.x, p.y));
  };

  /** course i's picture to its full size (or back to it, from wherever it has got to), over the others */
  const open = (i: number) => {
    const wait = going.current.get(i);
    if (wait != null) window.clearTimeout(wait);
    going.current.delete(i);
    const over = ++asked.current;
    setGrown((now) => now.map((g) => (g.at === i ? { ...g, open: true, over } : g)));
  };

  /** course i's picture back to the small one, and taken away once it is there (at once for anyone who asks for
   *  less motion: nothing moves, so there is nothing to wait for) */
  const shrink = (i: number) => {
    if (going.current.has(i)) return;
    setGrown((now) => now.map((g) => (g.at === i ? { ...g, open: false } : g)));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    going.current.set(i, window.setTimeout(() => {
      going.current.delete(i);
      setGrown((now) => now.filter((g) => g.at !== i));
    }, calm ? 0 : GONE));
  };

  /** the pointer has rested on course i's small picture: its grown one is added, small (GrownPicture opens it) */
  const grow = (i: number) => {
    if (pictureOf(i)) {
      if (going.current.has(i)) open(i);
      return;
    }
    const spot = spotOf(i);
    if (!spot) return;
    const over = ++asked.current;
    setGrown((now) => (now.some((g) => g.at === i) ? now : [...now, { at: i, spot, open: false, over }]));
  };

  /** course i's grown picture has been drawn small: open it, unless the pointer has gone in the meantime */
  const drawn = (i: number) => {
    if (going.current.has(i)) return;
    if (pointerOn(i)) open(i);
    else shrink(i);
  };

  useEffect(() => {
    const frame = box.current, el = strip.current;
    if (!frame || !el) return;
    const waits = going.current;
    const all = () => Array.from(frame.querySelectorAll<HTMLElement>(".hk-cs-zoom"));
    /** each grown picture: kept (or turned round, if it was on its way back) with the pointer on it, sent back
     *  without. One still being added is left to GrownPicture. */
    const sort = (on: (picture: HTMLElement) => boolean) => {
      for (const picture of all()) {
        const i = Number(picture.dataset.for);
        if (!on(picture)) shrink(i);
        else if (waits.has(i)) open(i);
      }
    };
    // Read from where the pointer is and not from a picture's own enter and leave: one that grew under a pointer
    // that never moved has not been entered, and would never be left.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      point.current = { x: e.clientX, y: e.clientY };
      sort((picture) => e.target instanceof Node && picture.contains(e.target));
    };
    // the page moved under a pointer that did not: the same question, asked of where the pointer was last seen
    const onPage = () => {
      const p = point.current;
      const under = p ? document.elementFromPoint(p.x, p.y) : null;
      sort((picture) => !!under && picture.contains(under));
    };
    const back = () => sort(() => false);
    // the small pictures moved from under them (a swipe of the strip, the window's width), or the page is out of
    // sight (a preview with its sound on must not go on playing there): gone at once
    const away = () => {
      for (const wait of waits.values()) window.clearTimeout(wait);
      waits.clear();
      setGrown((now) => (now.length ? [] : now));
    };
    const onHide = () => { if (document.visibilityState === "hidden") away(); };
    let width = frame.clientWidth;
    const sizes = new ResizeObserver(() => {
      if (Math.abs(frame.clientWidth - width) < 1) return;
      width = frame.clientWidth;
      away();
    });
    sizes.observe(frame);
    document.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("mouseleave", back);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("scroll", onPage, { passive: true });
    el.addEventListener("scroll", away, { passive: true });
    return () => {
      sizes.disconnect();
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", back);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("scroll", onPage);
      el.removeEventListener("scroll", away);
      stopRest();
      for (const wait of waits.values()) window.clearTimeout(wait);
      waits.clear();
    };
    // open and shrink read only what is kept between drawings (the refs) and set state from its latest value, so
    // the ones from the first drawing do the same work as any later ones
  }, []);

  return (
    <div ref={box} className="hk-cs-shelf-box">
      <div ref={strip} className="hk-cs-shelf-strip">
        {twelves.map((twelve, t) => (
          <div key={twelve[0][0].slug} className="hk-cs-shelf-page">
            {twelve.map((six, s) => (
              <ul key={six[0].slug} className="hk-cs-shelf" aria-hidden={seen && seen[t * 2 + s] === false ? true : undefined}>
                {six.map((c, k) => {
                  const i = (t * 2 + s) * SIX + k;
                  return (
                    <li key={c.slug} data-at={i}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "mouse") return;
                        point.current = { x: e.clientX, y: e.clientY };
                        stopRest();
                        rest.current = window.setTimeout(() => grow(i), REST);
                      }}
                      onPointerLeave={stopRest}>
                      {c.cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="hk-cs-shelf-pic" src={c.cover} alt={c.title} loading="lazy" decoding="async" width={320} height={180} />
                      ) : (
                        <span className="hk-cs-shelf-pic hk-cs-shelf-none">{c.title}</span>
                      )}
                    </li>
                  );
                })}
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
      {grown.map((g) => {
        const c = courses[g.at];
        return c ? <GrownPicture key={c.slug} course={c} grown={g} copy={copy} drawn={() => drawn(g.at)} /> : null;
      })}
    </div>
  );
}
