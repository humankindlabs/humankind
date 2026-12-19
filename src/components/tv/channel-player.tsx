// src/components/tv/channel-player.tsx — a 24/7 channel playing on humankind.center with no account (John 12/18:
// "yes let ORBIT play with no account - I'd want this to be a new page that pulls in the feed outside the
// app.humankind.center - have it in humankind.center/tv/ORBIT - no chat or commits"; and: "when the page loads we
// should have the feed play 1 or 2 commercials before viewing the feed - this should be triggered every 12hrs per ip
// connection - the ads should be managed in the admanger").
//
// THE FEED. The app's /api/public/tv/<channel>: the item on now with how far into it the channel's clock is, and
// the hours after it. The channel is a clock, not a playlist: this page plays what the clock says, moves on when
// the clock does, and asks again every minute (and when the tab is looked at again) so it never drifts off the
// app's page, the TVs or YouTube.
//
// THE PRE-ROLL. The first answer says which commercials this address is due before the feed, if any (the ad
// manager's "Pre-roll" placement; the app decides, once per the channel's hours per address). They play in order
// with no way past them; after the last one the page tells the app, and the feed starts on the clock's second.
//
// SOUND. A browser lets a page start a video with sound only after the visitor has touched the page. The player
// tries with sound, falls back to starting silent with a "Tap for sound" button, and when even that is held back
// shows a "Watch" button.
//
// SIGNED IN. A visitor who is signed in to humankind never gets this page: the server sends them to the channel's
// page in the app before any page is made (next.config.ts, by the sign-in cookie), and the homepage's ORBIT card
// links a member there itself (John 12/18: "we shouldn't load the the page then do the redirect"). Nothing here
// asks who the visitor is.
//
// One Vimeo player for everything (the SDK's loadVideo between items), so the sound setting carries from the ads
// into the shows. No chat, no comments, no list of members: this page is the channel alone.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useViewReport, type ViewItem } from "./use-view-report";
import { OrbitIcon } from "@/components/brand/channel-marks";

const APP = (process.env.NEXT_PUBLIC_APP_URL || "https://app.humankind.center").replace(/\/+$/, "");
const POLL_MS = 60_000;
/** the player is moved to the clock's second when it is this far off it */
const DRIFT_SECONDS = 10;
/** a pre-roll ad that has made no progress for this long (it never started, or it stalled) is passed over */
const STALL_MS = 15_000;

type AdInfo = { id: string; advertiser?: string | null; site?: string | null; linkLabel?: string | null; tapUrl?: string | null; slot?: number | null; count?: number | null };
type CardShow = { title: string; inMinutes: number | null };
type FeedItem = {
  key: string;
  kind: "show" | "ad" | "clip" | "card" | "members";
  videoId: string | null;
  title: string;
  thumbnail: string | null;
  duration: number;
  startsIn: number;
  ad?: AdInfo;
  card?: { comingUp: boolean; title: string | null; thumbnail: string | null; then: CardShow[]; shows: CardShow[] };
};
type PrerollAd = { id: string; videoId: string; duration: number; title: string; advertiser: string | null; site: string | null; linkLabel: string | null; tapUrl: string | null };
type Feed = { enabled: boolean; channel: { slug: string; name: string }; at: number; items: FeedItem[]; preroll: { ads: PrerollAd[] } | null };

type VimeoPlayer = {
  ready(): Promise<void>;
  loadVideo(id: number): Promise<unknown>;
  play(): Promise<void>;
  pause(): Promise<void>;
  getPaused(): Promise<boolean>;
  getCurrentTime(): Promise<number>;
  setCurrentTime(seconds: number): Promise<number>;
  setMuted(muted: boolean): Promise<boolean>;
  setVolume(volume: number): Promise<number>;
  requestFullscreen(): Promise<void>;
  on(event: string, handler: (data: { seconds?: number; duration?: number }) => void): void;
  destroy(): Promise<void>;
};
declare global {
  interface Window { Vimeo?: { Player: new (element: HTMLElement, options: Record<string, unknown>) => VimeoPlayer } }
}

/** what the player box shows at this moment */
type OnScreen =
  | { id: string; from: "preroll"; index: number; of: number; ad: PrerollAd }
  | { id: string; from: "feed"; item: FeedItem; offset: number };

let sdk: Promise<void> | null = null;
function loadSdk(): Promise<void> {
  if (window.Vimeo?.Player) return Promise.resolve();
  if (!sdk) {
    sdk = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://player.vimeo.com/api/player.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => { sdk = null; reject(new Error("the player could not be loaded")); };
      document.head.appendChild(script);
    });
  }
  return sdk;
}

/** a marker for this tab, in the form the app's ad log takes (letters, digits, - _ . :), so a play is one viewer's */
function sessionMarker(): string {
  const make = () => `tv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    const have = window.sessionStorage.getItem("hk_tv_session");
    if (have) return have;
    const id = make();
    window.sessionStorage.setItem("hk_tv_session", id);
    return id;
  } catch {
    return make();
  }
}

const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const timeOfDay = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

const inWords = (minutes: number | null) => (minutes == null ? "" : minutes < 1 ? "next" : minutes < 60 ? `in ${Math.round(minutes)} min` : `in ${Math.floor(minutes / 60)} h ${Math.round(minutes % 60)} min`);

export function ChannelPlayer({ channel, name }: { channel: string; name: string }) {
  const feedUrl = `${APP}/api/public/tv/${encodeURIComponent(channel)}`;
  const [state, setState] = useState<"loading" | "playing" | "off" | "error">("loading");
  // the feed as last given, with this page's own clock at the moment it arrived (performance.now, which a change of
  // the computer's clock does not move) and the time of day at that moment
  const [feed, setFeed] = useState<{ items: FeedItem[]; base: number; wall: number } | null>(null);
  /** this page's clock, moved once a second */
  const [now, setNow] = useState(0);
  const [preroll, setPreroll] = useState<{ ads: PrerollAd[]; index: number } | null>(null);
  const [muted, setMuted] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  /** the item whose own video is really playing (its player has moved past its first moment): an ad's play is
   *  told to the ad manager on this, never on the clock alone */
  const [playingId, setPlayingId] = useState("");
  /** something has played on this page (the controls and the ads' words wait for it) */
  const [started, setStarted] = useState(false);
  /** the tab is in the background */
  const [hidden, setHidden] = useState(false);
  /** seconds into the video on screen, from the player (the ads' countdown) */
  const [position, setPosition] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<VimeoPlayer | null>(null);
  const mutedRef = useRef(false);
  const prerollRef = useRef<{ ads: PrerollAd[]; index: number } | null>(null);
  const onScreenRef = useRef<OnScreen | null>(null);
  const feedRef = useRef<{ items: FeedItem[]; base: number; wall: number } | null>(null);
  const needsTapRef = useRef(false);
  /** the item whose video the player has finished loading: the player's events before that are the last video's */
  const loadedRef = useRef("");
  /** when the video on screen last moved (this page's clock): the pre-roll's stall watch reads it */
  const movedRef = useRef(0);
  const reported = useRef(new Set<string>());
  const session = useRef("");
  /** ask the app for the feed again (set by the effect that owns the asking) */
  const askRef = useRef<(first: boolean) => Promise<Feed | null>>(async () => null);

  // ── the feed ──────────────────────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    let alive = true;
    session.current = sessionMarker();
    // the player's script is fetched while the app is asked, so the first picture is not kept waiting for it
    void loadSdk().catch(() => undefined);
    // `last`: a first load that fails is tried again before the page says so
    const ask = async (first: boolean, last = true): Promise<Feed | null> => {
      const sent = performance.now();
      try {
        const res = await fetch(first ? `${feedUrl}?pre=1` : feedUrl, { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as Feed;
        if (!alive) return null;
        if (!data.enabled || !data.items?.length) { setState("off"); setFeed(null); return data; }
        // the answer's clock is the server's at some moment between the asking and the arriving: the middle
        const arrived = performance.now();
        const base = (sent + arrived) / 2;
        // an item with a moment left is over by the time anything could play: without this an answer that lands
        // just after a change would put the item just left back on screen for that moment
        const items = data.items.length > 1 && data.items[0].startsIn + data.items[0].duration < 2 ? data.items.slice(1) : data.items;
        // the commercials before the feed are set in the same breath as the feed, and first: set a moment later
        // (as they were), the show came on and played for a second before the first ad took its place (John
        // 12/18: "the pre roll should please right away - right now the live stream plays for a sec then the ads
        // play")
        if (first && data.preroll?.ads?.length) {
          const pre = { ads: data.preroll.ads, index: 0 };
          prerollRef.current = pre;
          setPreroll(pre);
        }
        setFeed({ items, base, wall: Date.now() - (arrived - base) });
        setNow(arrived);
        setState("playing");
        return data;
      } catch {
        // a poll that fails changes nothing: the page goes on by its own clock; a first load that fails says so
        if (alive && first && last) setState("error");
        return null;
      }
    };
    askRef.current = ask;
    const begin = setTimeout(() => {
      void (async () => {
        let data: Feed | null = null;
        for (let attempt = 0; attempt < 3 && alive && !data; attempt++) {
          if (attempt) await new Promise((r) => setTimeout(r, 2000));
          data = await ask(true, attempt === 2);
        }
      })();
    }, 0);
    const poll = setInterval(() => { if (!document.hidden) void ask(false); }, POLL_MS);
    const second = setInterval(() => setNow(performance.now()), 1000);
    // a tab left in the background drifts: its timers are held. Back in front, it asks at once.
    const seen = () => { setHidden(document.hidden); if (!document.hidden) void ask(false); };
    document.addEventListener("visibilitychange", seen);
    return () => { alive = false; clearTimeout(begin); clearInterval(poll); clearInterval(second); document.removeEventListener("visibilitychange", seen); };
  }, [feedUrl]);

  // ── what is on screen ─────────────────────────────────────────────────────────────────────────────────────
  const elapsed = feed ? (now - feed.base) / 1000 : 0;
  const feedIndex = feed ? feed.items.findIndex((item) => elapsed < item.startsIn + item.duration) : -1;
  // the list ran out (a page that could not ask for a long while): ask now
  const ranOut = !!feed && feedIndex === -1;
  useEffect(() => { if (ranOut) void askRef.current(false); }, [ranOut]);

  const onScreen: OnScreen | null = useMemo(() => {
    if (preroll) {
      const ad = preroll.ads[preroll.index];
      return ad ? { id: `pre:${preroll.index}:${ad.id}`, from: "preroll", index: preroll.index, of: preroll.ads.length, ad } : null;
    }
    if (!feed || feedIndex < 0) return null;
    const item = feed.items[feedIndex];
    return { id: `feed:${item.key}`, from: "feed", item, offset: Math.max(0, elapsed - item.startsIn) };
    // the offset is read once, when the item comes on: the clock's seconds after that are the player's own
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preroll, feed, feedIndex]);
  useEffect(() => { onScreenRef.current = onScreen; }, [onScreen]);
  useEffect(() => { feedRef.current = feed; }, [feed]);
  useEffect(() => { needsTapRef.current = needsTap; }, [needsTap]);
  const onScreenId = onScreen?.id ?? "";
  const videoId = onScreen ? (onScreen.from === "preroll" ? onScreen.ad.videoId : onScreen.item.videoId) : null;

  // ── the pre-roll's end ────────────────────────────────────────────────────────────────────────────────────
  /** the ad of the pre-roll named by `id` is over (it ended, failed, or ran past its length): the next one, or the
   *  feed. A second call for the same ad does nothing. */
  const endOfAd = useCallback((id: string) => {
    const pre = prerollRef.current;
    if (!pre || onScreenRef.current?.id !== id) return;
    if (pre.index + 1 < pre.ads.length) {
      const next = { ads: pre.ads, index: pre.index + 1 };
      prerollRef.current = next;
      // the ad on screen is over at once, before the next render says so: a late second call finds another id
      onScreenRef.current = null;
      setPreroll(next);
      return;
    }
    // the last one: the app is told, and the feed is asked for again so it starts on the clock's second
    prerollRef.current = null;
    onScreenRef.current = null;
    setPreroll(null);
    void fetch(`${feedUrl}/preroll`, { method: "POST", keepalive: true }).catch(() => undefined);
    void askRef.current(false);
  }, [feedUrl]);

  // ── the player ────────────────────────────────────────────────────────────────────────────────────────────
  /** start what is on screen; when the browser holds it back, start it silent; when it holds that back too, ask
   *  for a tap */
  const start = useCallback(async (player: VimeoPlayer, id: string) => {
    const same = () => onScreenRef.current?.id === id;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    try { await player.play(); } catch { /* held back: looked at below */ }
    await wait(1200);
    if (!same()) return;
    let paused = await player.getPaused().catch(() => true);
    if (paused && !mutedRef.current) {
      mutedRef.current = true; setMuted(true);
      await player.setMuted(true).catch(() => undefined);
      try { await player.play(); } catch { /* still held back */ }
      await wait(1200);
      if (!same()) return;
      paused = await player.getPaused().catch(() => true);
    }
    setNeedsTap(paused);
  }, []);

  /** a show that is off the clock's second by more than a little is moved onto it */
  const toTheClock = useCallback(() => {
    const current = onScreenRef.current, player = playerRef.current, list = feedRef.current;
    if (!list || !player || !current || current.from !== "feed" || !current.item.videoId || loadedRef.current !== current.id) return;
    const item = list.items.find((it) => it.key === current.item.key);
    if (!item) return;
    const want = (performance.now() - list.base) / 1000 - item.startsIn;
    void player.getCurrentTime().then((have) => {
      if (onScreenRef.current?.id === current.id && Math.abs(have - want) > DRIFT_SECONDS && want > 0 && want < item.duration - 5) void player.setCurrentTime(want).catch(() => undefined);
    }, () => undefined);
  }, []);

  /** the video on screen is paused when it should be playing (the phone put the tab away, a media key): play it,
   *  and where the browser will not, show the button */
  const keepPlaying = useCallback(() => {
    const current = onScreenRef.current, player = playerRef.current;
    if (!player || !current || document.hidden || loadedRef.current !== current.id) return;
    if (current.from === "feed" && !current.item.videoId) return;
    void player.getPaused().then((paused) => {
      if (!paused || onScreenRef.current?.id !== current.id) return;
      void player.play().then(() => { setNeedsTap(false); toTheClock(); }, () => setNeedsTap(true));
    }, () => undefined);
  }, [toTheClock]);

  useEffect(() => {
    const current = onScreenRef.current;
    loadedRef.current = "";
    if (!onScreenId || !current || current.id !== onScreenId) {
      // nothing to show (the channel went off the air, the list ran out): what was playing stops
      void playerRef.current?.pause().catch(() => undefined);
      return;
    }
    if (!videoId) {
      // a card: the video behind it stops
      void playerRef.current?.pause().catch(() => undefined);
      return;
    }
    let alive = true;
    movedRef.current = performance.now();
    const at = current.from === "feed" ? Math.floor(current.offset) : 0;
    void (async () => {
      let making: VimeoPlayer | null = null;
      try {
        await loadSdk();
        if (!alive || !holderRef.current || !window.Vimeo) return;
        let player = playerRef.current;
        if (!player) {
          // each player on an element of its own: one whose first video cannot be shown is dead for good, and is
          // thrown away with its element so the next item gets a new one
          const mount = document.createElement("div");
          holderRef.current.replaceChildren(mount);
          making = player = new window.Vimeo.Player(mount, {
            id: Number(videoId), autoplay: true, muted: mutedRef.current, controls: false, title: false, byline: false, portrait: false,
            playsinline: true, keyboard: false, pip: false, dnt: true,
          });
          const mine = player;
          const live = () => playerRef.current === mine && !!loadedRef.current && loadedRef.current === onScreenRef.current?.id;
          player.on("timeupdate", (d) => {
            if (!live()) return;
            const seconds = d.seconds ?? 0;
            setPosition(seconds);
            if (seconds > 0.2) { movedRef.current = performance.now(); setPlayingId(loadedRef.current); setStarted(true); }
          });
          player.on("ended", () => { const on = onScreenRef.current; if (live() && on?.from === "preroll") endOfAd(on.id); });
          player.on("play", () => { if (live()) setNeedsTap(false); });
          // paused by something other than this page (never at a video's own end, where the clock moves on)
          player.on("pause", (d) => {
            if (!live() || (d.duration != null && d.seconds != null && d.duration - d.seconds < 1.5)) return;
            setTimeout(keepPlaying, 400);
          });
          await player.ready();
          // the item changed while this one was loading: the next item has made its own player
          if (!alive) { making = null; void player.destroy().catch(() => undefined); return; }
          playerRef.current = player;
          making = null;
        } else {
          await player.loadVideo(Number(videoId));
        }
        if (!alive) return;
        loadedRef.current = current.id;
        movedRef.current = performance.now();
        setPosition(0);
        if (at > 2) await player.setCurrentTime(at).catch(() => undefined);
        await start(player, current.id);
      } catch {
        if (making) {
          void making.destroy().catch(() => undefined);
          if (alive) holderRef.current?.replaceChildren();
        }
        // a video that cannot be loaded: an ad is passed over; a show is left to the clock, which moves on
        if (alive && current.from === "preroll") endOfAd(current.id);
      }
    })();
    return () => { alive = false; };
  }, [onScreenId, videoId, start, endOfAd, keepPlaying]);

  // a pre-roll ad that does not move (it never started, it stalled, the player died) is passed over, so nobody is
  // held at the door. Not while the page waits for a tap, and not while the tab is in the background.
  const inPreroll = !!preroll;
  useEffect(() => {
    if (!inPreroll) return;
    const watch = setInterval(() => {
      const on = onScreenRef.current;
      if (!on || on.from !== "preroll") return;
      if (document.hidden || needsTapRef.current) { movedRef.current = performance.now(); return; }
      if (performance.now() - movedRef.current > STALL_MS) endOfAd(on.id);
    }, 2000);
    return () => clearInterval(watch);
  }, [inPreroll, endOfAd]);

  // back in front: a video the phone paused while the tab was away plays again
  useEffect(() => { if (!hidden) { const t = setTimeout(keepPlaying, 600); return () => clearTimeout(t); } }, [hidden, keepPlaying]);

  useEffect(() => () => { void playerRef.current?.destroy().catch(() => undefined); playerRef.current = null; }, []);

  // the clock's second, kept: after each answer from the app a show that has drifted is moved back onto it
  useEffect(() => {
    if (!feed) return;
    // after the list above has been handed to the refs
    const t = setTimeout(toTheClock, 0);
    return () => clearTimeout(t);
  }, [feed, toTheClock]);

  // ── an ad's play, told to the ad manager once, when it is really playing ──────────────────────────────────
  const adId = onScreen ? (onScreen.from === "preroll" ? onScreen.ad.id : onScreen.item.ad?.id ?? null) : null;
  const adPlaying = !!adId && !!onScreenId && playingId === onScreenId;
  useEffect(() => {
    if (!adId || !adPlaying || hidden) return;
    const once = `${onScreenId}|${adId}`;
    if (reported.current.has(once)) return;
    reported.current.add(once);
    void fetch(`${APP}/api/ads/play`, { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({ adId, surface: "web", session: session.current }) }).catch(() => undefined);
  }, [adId, onScreenId, adPlaying, hidden]);

  // ── the view, told to the app's analytics while its video is really playing (use-view-report.ts) ──────────
  const viewing: ViewItem | null = !onScreen || !onScreenId || playingId !== onScreenId ? null
    : onScreen.from === "preroll"
      ? { id: onScreen.id, videoId: onScreen.ad.videoId, title: onScreen.ad.title, duration: onScreen.ad.duration, commercial: true, offset: 0 }
      : onScreen.item.videoId
        ? { id: onScreen.id, videoId: onScreen.item.videoId, title: onScreen.item.title, duration: onScreen.item.duration, commercial: onScreen.item.kind === "ad", offset: onScreen.offset }
        : null;
  // the app's slug for ORBIT is "youtube" (its features/broadcast/channel-names.ts); the address here says ORBIT
  useViewReport(channel.toLowerCase() === "orbit" ? "youtube" : channel.toLowerCase(), viewing, position);

  // ── the buttons ───────────────────────────────────────────────────────────────────────────────────────────
  const soundOn = () => {
    const player = playerRef.current;
    mutedRef.current = false; setMuted(false); setNeedsTap(false);
    if (!player) return;
    void player.setMuted(false).catch(() => undefined);
    void player.setVolume(1).catch(() => undefined);
    // a show that waited for the tap is behind the clock by the wait
    void player.play().then(toTheClock, () => undefined);
    // an ad that will not start even at a tap is passed over by the stall watch, which counts from the tap
    movedRef.current = performance.now();
  };
  const toggleSound = () => {
    if (muted) return soundOn();
    mutedRef.current = true; setMuted(true);
    void playerRef.current?.setMuted(true).catch(() => undefined);
  };
  const fullScreen = () => {
    const box = boxRef.current;
    if (!box) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else if (box.requestFullscreen) void box.requestFullscreen().catch(() => undefined);
    // a phone that cannot make a box full screen can still make the video so
    else void playerRef.current?.requestFullscreen().catch(() => undefined);
  };

  // ── what the words say ────────────────────────────────────────────────────────────────────────────────────
  const item = onScreen?.from === "feed" ? onScreen.item : null;
  const ad: (AdInfo & { duration: number; title: string }) | null = onScreen?.from === "preroll"
    ? { ...onScreen.ad, slot: onScreen.index + 1, count: onScreen.of, duration: onScreen.ad.duration, title: onScreen.ad.title }
    : item?.kind === "ad" && item.ad ? { ...item.ad, duration: item.duration, title: item.title } : null;
  const adLeft = ad ? (onScreen?.from === "feed" ? item!.startsIn + item!.duration - elapsed : ad.duration - position) : 0;
  // until the feed: what is left of this ad and the ones after it
  const prerollLeft = onScreen?.from === "preroll" ? adLeft + preroll!.ads.slice(onScreen.index + 1).reduce((sum, a) => sum + a.duration, 0) : 0;
  const shows = feed ? feed.items.filter((it, i) => it.kind === "show" && i >= Math.max(0, feedIndex)) : [];
  const nowShow = item?.kind === "show" ? item : null;
  const upNext = shows.filter((s) => s !== nowShow).slice(0, 5);

  return (
    <div className="hk-tv">
      <div className="hk-tv-box" ref={boxRef}>
        <div className="hk-tv-video" ref={holderRef} />

        {/* before anything plays: the channel's mark */}
        {(state === "loading" || (state === "playing" && !started && !needsTap && !!videoId)) && (
          <div className="hk-tv-cover"><OrbitIcon className="hk-tv-spin" /></div>
        )}
        {state === "off" && <div className="hk-tv-cover"><p>{name} is off the air just now. Please look in again soon.</p></div>}
        {state === "error" && <div className="hk-tv-cover"><p>{name} could not be reached just now.</p><button type="button" className="hk-tv-pill" onClick={() => window.location.reload()}>Try again</button></div>}

        {/* the card before a show */}
        {item?.kind === "card" && (
          <div className="hk-tv-card" style={item.card?.thumbnail ? { backgroundImage: `linear-gradient(180deg, rgba(5,6,13,0.55), rgba(5,6,13,0.92)), url(${item.card.thumbnail})` } : undefined}>
            <span className="hk-tv-kicker">{item.card?.comingUp ? "Coming up" : "Next"}</span>
            {item.card?.comingUp ? (
              <ul>{item.card.shows.map((s, i) => <li key={i}><strong>{s.title}</strong><em>{inWords(s.inMinutes)}</em></li>)}</ul>
            ) : (
              <>
                <h2>{item.card?.title ?? item.title.replace(/^Next:\s*/, "")}</h2>
                {!!item.card?.then.length && <ul className="then">{item.card.then.map((s, i) => <li key={i}><strong>{s.title}</strong><em>{inWords(s.inMinutes)}</em></li>)}</ul>}
              </>
            )}
          </div>
        )}
        {item?.kind === "members" && (
          <div className="hk-tv-card"><span className="hk-tv-kicker">For members</span><h2>{item.title}</h2><a className="hk-tv-pill" href={`${APP}/register`}>Become a member</a></div>
        )}

        {/* an ad: who it is from, which of how many, what is left of it; and its button */}
        {ad && started && (
          <>
            <div className="hk-tv-ad">
              {ad.advertiser ? <span>Sponsored · {ad.advertiser}</span> : <span>{name}</span>}
              {!!ad.count && ad.count > 1 && !!ad.slot && <span>{ad.slot} of {ad.count}</span>}
              <span>{clock(adLeft)}</span>
            </div>
            {onScreen?.from === "preroll" && <div className="hk-tv-soon">{name} starts in {clock(prerollLeft)}</div>}
            {ad.tapUrl && <a className="hk-tv-pill hk-tv-go" href={ad.tapUrl} target="_blank" rel="noopener noreferrer">{ad.linkLabel || "Learn more"}{ad.site ? <em>{ad.site}</em> : null}</a>}
          </>
        )}

        {needsTap && (
          <button type="button" className="hk-tv-tap" onClick={soundOn} aria-label={`Watch ${name}`}>
            <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
            <span>Watch {name}</span>
          </button>
        )}
        {muted && started && !needsTap && (
          <button type="button" className="hk-tv-pill hk-tv-sound" onClick={soundOn}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4-2.7-2.7z" fill="currentColor" /></svg>
            Tap for sound
          </button>
        )}

        {started && (
          <div className="hk-tv-controls">
            <button type="button" onClick={toggleSound} aria-label={muted ? "Sound on" : "Sound off"}>
              {muted
                ? <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4-2.7-2.7z" fill="currentColor" /></svg>
                : <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm11.5 3A4.5 4.5 0 0 0 13 8v8a4.5 4.5 0 0 0 2.5-4zM13 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" fill="currentColor" /></svg>}
            </button>
            <button type="button" onClick={fullScreen} aria-label="Full screen">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 5h5v2H7v3H5V5zm9 0h5v5h-2V7h-3V5zM5 14h2v3h3v2H5v-5zm12 0h2v5h-5v-2h3v-3z" fill="currentColor" /></svg>
            </button>
          </div>
        )}
      </div>

      <div className="hk-tv-now">
        {state === "playing" && <span className="hk-tv-live"><i />Live</span>}
        <div>
          <p className="label">{preroll ? "Starting soon" : nowShow ? "On now" : shows.length ? "Next" : ""}</p>
          <h1>{(nowShow ?? shows[0])?.title ?? `${name} 24/7`}</h1>
        </div>
      </div>

      {!!upNext.length && feed && (
        <section className="hk-tv-next" aria-label="Coming up">
          <h2>Coming up</h2>
          <ol>
            {upNext.map((s) => (
              <li key={s.key}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {s.thumbnail ? <img src={s.thumbnail} alt="" loading="lazy" /> : <span className="blank" />}
                <div><time>{timeOfDay(feed.wall + s.startsIn * 1000)}</time><strong>{s.title}</strong></div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
