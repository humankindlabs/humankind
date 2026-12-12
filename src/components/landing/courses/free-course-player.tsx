// src/components/landing/courses/free-course-player.tsx
//
// The free course on /hi/courses: a Vimeo player with the course's lessons beside it (below it on a phone). Clicking a
// lesson switches the player to it. No account is needed to watch. The words come from the page (src/app/courses).
"use client";

import { useEffect, useRef, useState } from "react";
import { trackCourses } from "./courses-tracker";

export type FreeLesson = { title: string; vimeoId: string; hash: string | null; seconds: number };

const GREEN = "#0CB001";

/** seconds as m:ss (h:mm:ss past an hour); empty when the length is unknown */
function clock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

function vimeoSrc(id: string, hash: string | null, autoplay: boolean): string {
  return `https://player.vimeo.com/video/${encodeURIComponent(id)}?${hash ? `h=${encodeURIComponent(hash)}&` : ""}title=0&byline=0&portrait=0&dnt=1${autoplay ? "&autoplay=1" : ""}`;
}

export function FreeCoursePlayer({
  lessons,
  listTitle,
  nowPlayingLabel,
  nextLabel,
}: {
  lessons: FreeLesson[];
  listTitle: string;
  nowPlayingLabel: string;
  nextLabel: string;
}) {
  const [index, setIndex] = useState(0);
  // The first lesson waits for a press of play; a lesson picked from the list starts by itself.
  const [picked, setPicked] = useState(false);
  const lesson = lessons[index];

  // A lesson that starts playing is reported once (landing.lesson), by the player's own word that it plays: the first
  // lesson starts with a press inside Vimeo's frame, which the page cannot see any other way. Vimeo's player says
  // "ready" to the page; the page then asks it to say "play".
  const frame = useRef<HTMLIFrameElement | null>(null);
  const told = useRef(new Set<number>());
  useEffect(() => {
    const VIMEO = "https://player.vimeo.com";
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== VIMEO || !frame.current || e.source !== frame.current.contentWindow) return;
      let said: { event?: string } | null = null;
      try { said = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
      if (said?.event === "ready") {
        frame.current.contentWindow?.postMessage(JSON.stringify({ method: "addEventListener", value: "play" }), VIMEO);
      } else if (said?.event === "play" && !told.current.has(index)) {
        told.current.add(index);
        trackCourses("landing.lesson", { lesson: index + 1, of: lessons.length, title: lessons[index]?.title ?? null });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [index, lessons]);

  if (!lesson) return null;

  const choose = (i: number) => {
    setIndex(i);
    setPicked(true);
  };

  return (
    <div className="hk-fc">
      <style>{`
        .hk-fc { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 1.25rem; align-items: start; }
        .hk-fc-frame { position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden; background: #000; border: 1px solid rgba(255,255,255,0.1); }
        .hk-fc-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
        .hk-fc-now { margin-top: 0.9rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .hk-fc-now p { margin: 0; font-size: 0.95rem; color: rgba(255,255,255,0.85); }
        .hk-fc-now span { color: rgba(255,255,255,0.5); }
        .hk-fc-next { background: none; border: 1px solid rgba(255,255,255,0.2); color: #fff; border-radius: 99px; padding: 0.5rem 1.1rem; font-size: 0.88rem; font-weight: 600; cursor: pointer; font-family: inherit; }
        .hk-fc-next:hover { border-color: rgba(255,255,255,0.45); }
        .hk-fc-list { border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); border-radius: 16px; overflow: hidden; }
        .hk-fc-list h3 { margin: 0; padding: 1rem 1.1rem; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255,255,255,0.55); border-bottom: 1px solid rgba(255,255,255,0.08); }
        .hk-fc-list ol { list-style: none; margin: 0; padding: 0.35rem; max-height: 420px; overflow-y: auto; }
        .hk-fc-item { width: 100%; display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; gap: 0.6rem; align-items: center; text-align: left; background: none; border: 0; border-radius: 10px; padding: 0.7rem 0.75rem; color: rgba(255,255,255,0.78); font-family: inherit; font-size: 0.93rem; line-height: 1.4; cursor: pointer; }
        .hk-fc-item:hover { background: rgba(255,255,255,0.05); }
        .hk-fc-item[aria-current="true"] { background: rgba(12,176,1,0.12); color: #fff; }
        .hk-fc-num { width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.78rem; font-weight: 700; background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.7); }
        .hk-fc-item[aria-current="true"] .hk-fc-num { background: ${GREEN}; color: #fff; }
        .hk-fc-len { font-size: 0.82rem; color: rgba(255,255,255,0.45); font-variant-numeric: tabular-nums; }
        @media (max-width: 900px) {
          .hk-fc { grid-template-columns: 1fr; }
          .hk-fc-list ol { max-height: none; }
        }
      `}</style>

      <div>
        <div className="hk-fc-frame">
          <iframe
            ref={frame}
            key={`${lesson.vimeoId}-${index}`}
            src={vimeoSrc(lesson.vimeoId, lesson.hash, picked)}
            title={lesson.title}
            // the player is below the first screen: it loads as the visitor comes near it, not with the page
            loading={picked ? undefined : "lazy"}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="hk-fc-now">
          <p>
            <span>{nowPlayingLabel} {index + 1}/{lessons.length}: </span>
            {lesson.title}
          </p>
          {index < lessons.length - 1 ? (
            <button type="button" className="hk-fc-next" onClick={() => choose(index + 1)}>
              {nextLabel} →
            </button>
          ) : null}
        </div>
      </div>

      <div className="hk-fc-list">
        <h3>{listTitle}</h3>
        <ol>
          {lessons.map((l, i) => (
            <li key={`${l.vimeoId}-${i}`}>
              <button type="button" className="hk-fc-item" aria-current={i === index} onClick={() => choose(i)}>
                <span className="hk-fc-num">
                  {i === index ? (
                    <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
                      <path d="M0 0 L10 6 L0 12 Z" fill="currentColor" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                <span>{l.title}</span>
                <span className="hk-fc-len">{clock(l.seconds)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
