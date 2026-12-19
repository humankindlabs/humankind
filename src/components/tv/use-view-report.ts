// The views on humankind.center/tv/<channel>, told to the app's analytics (John 12/19, watching /tv/ORBIT while the
// admin's "Watching live" tile read ORBIT 0: "we should be capturing this data").
//
// The same three events the app's own players send (lib/analytics/hooks/use-media-tracker.ts in the app), to the
// same /api/analytics/track: media.view.start when an item's video is really playing, media.view.heartbeat every
// 15 s while it plays, media.view.finish when it goes off (the next item, or the tab closing). The app's one rule
// for "watching now" reads exactly these rows (lib/analytics/watching-now.ts: a start or heartbeat in the last
// 90 s), and it puts a view on ORBIT by `channel`. ORBIT's slug in the app is "youtube" (features/broadcast/
// channel-names.ts), so that is what is sent, not the word in this page's address.
//
// A show is content_type "broadcast"; a commercial (in a break or before the feed) is "commercial", so the
// channel's watch hours are not padded with ads. The session id is the site's own (lib/analytics/client.ts), so a
// visitor's page views and views stay one visitor.
import { useEffect, useRef } from "react";

const TRACK = "https://app.humankind.center/api/analytics/track";
const SESSION_KEY = "hk_analytics_session_id";
const BEAT_MS = 15_000;

export type ViewItem = { id: string; videoId: string; title: string; duration: number; commercial: boolean; offset: number };

function sessionId(): string {
  try {
    let id = window.sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

async function send(event: string, properties: Record<string, unknown>): Promise<string | null> {
  try {
    const r = await fetch(TRACK, {
      method: "POST", mode: "cors", credentials: "include", keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_name: event, event_category: "media", properties, source: "marketing_tv", session_id: sessionId() }),
    });
    const j = (await r.json().catch(() => null)) as { event_id?: string | null } | null;
    return j?.event_id ?? null;
  } catch {
    return null;
  }
}

type Open = { key: string; eventId: Promise<string | null>; startedAt: number; startPos: number; duration: number; finished: boolean };

/** item: what is really playing now (null between items, while loading, or before the first tap); position: the
 *  player's seconds in that video; channel: the app's slug for the channel ("youtube" is ORBIT). */
export function useViewReport(channel: string, item: ViewItem | null, position: number) {
  const open = useRef<Open | null>(null);
  const pos = useRef(position);
  const on = useRef(!!item);
  useEffect(() => { pos.current = position; on.current = !!item; });

  const watched = (o: Open) => Math.max(0, Math.round((performance.now() - o.startedAt) / 1000));

  const finish = (reason: "ended" | "navigation" | "tab_close") => {
    const o = open.current;
    if (!o || o.finished) return;
    o.finished = true;
    open.current = null;
    const sec = watched(o);
    void o.eventId.then((id) => {
      if (!id) return;
      const pct = o.duration > 0 ? Math.min(100, Math.round(((o.startPos + sec) / o.duration) * 100)) : 0;
      void send("media.view.finish", { event_id: id, duration_watched_sec: sec, completion_pct: pct, is_complete: pct >= 90, reason });
    });
  };

  // a new item on: the last one finishes, this one starts
  const key = item ? `${item.id}|${item.videoId}` : "";
  useEffect(() => {
    if (!item) return;
    if (open.current?.key === key) return;
    finish("ended");
    open.current = {
      key, startedAt: performance.now(), startPos: Math.round(item.offset), duration: item.duration, finished: false,
      eventId: send("media.view.start", {
        video_id: item.videoId, video_title: item.title, content_type: item.commercial ? "commercial" : "broadcast",
        source: "marketing_tv", channel, total_duration_sec: Math.round(item.duration), start_position_sec: Math.round(item.offset),
      }),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, channel]);

  // heartbeats while a view is open
  useEffect(() => {
    const beat = () => {
      const o = open.current;
      if (!o || !on.current) return;   // paused, loading or waiting for a tap: no sign of life
      void o.eventId.then((id) => {
        if (id && !o.finished) void send("media.view.heartbeat", { event_id: id, duration_watched_sec: watched(o), current_position_sec: Math.round(pos.current) });
      });
    };
    const t = setInterval(beat, BEAT_MS);
    const hide = () => { if (document.hidden) beat(); };
    const leave = () => finish("tab_close");
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", leave);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
      finish("navigation");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
