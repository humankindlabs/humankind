// humankind.center/tv/ORBIT — ORBIT, the 24/7 channel, playing with no account (John 12/18: "yes let ORBIT play with
// no account - I'd want this to be a new page that pulls in the feed outside the app.humankind.center - have it in
// humankind.center/tv/ORBIT - no chat or commits"). The feed, its clock, the commercials before it and the breaks
// inside it all come from the app (components/tv/channel-player.tsx); this file is the page around the player.
//
// The address works in any case (/tv/ORBIT, /tv/orbit). A channel is added to CHANNELS when the app gives it a
// public feed (the app's features/broadcast/public-page.ts): ROOT has none, it carries members' shows.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrbitWordmark } from "@/components/brand/channel-marks";
import { ChannelPlayer } from "@/components/tv/channel-player";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

const APP = (process.env.NEXT_PUBLIC_APP_URL || "https://app.humankind.center").replace(/\/+$/, "");

const CHANNELS: Record<string, { name: string; path: string; line: string; description: string }> = {
  orbit: {
    name: "ORBIT",
    path: "/tv/ORBIT",
    line: "Talks, meditation, sound healing and comedy, around the clock.",
    description: "ORBIT is humankind's 24/7 channel: consciousness talks, meditation, sound healing and comedy, playing now. Free to watch, no account needed.",
  },
};

type PageProps = { params: Promise<{ channel: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const key = (await params).channel.toLowerCase();
  const channel = Object.hasOwn(CHANNELS, key) ? CHANNELS[key] : null;
  if (!channel) return {};
  const title = `${channel.name} 24/7`;
  return {
    title,
    description: channel.description,
    alternates: { canonical: `https://humankind.center${channel.path}` },
    openGraph: { title: `${title} · humankind`, description: channel.description, url: `https://humankind.center${channel.path}`, siteName: "humankind", images: [{ url: "/og-image.jpg" }] },
  };
}

export default async function TvChannelPage({ params }: PageProps) {
  const key = (await params).channel.toLowerCase();
  const channel = Object.hasOwn(CHANNELS, key) ? CHANNELS[key] : null;
  if (!channel) notFound();
  const join = `${APP}/register?tier=free&redirect=${encodeURIComponent("/media/channel/orbit")}`;

  return (
    <div className="hk-tv-page">
      <header className="hk-tv-top">
        <Link href="/" className="hk-tv-brand" aria-label="humankind home">humankind</Link>
        <OrbitWordmark title={channel.name} className="hk-tv-mark" />
        <nav>
          <a href={`${APP}/login`}>Sign in</a>
          <a className="join" href={join}>Create a free account</a>
        </nav>
      </header>

      {/* the player is Vimeo's: its address is opened early so the first picture comes sooner */}
      <link rel="preconnect" href="https://player.vimeo.com" />
      <main>
        <ChannelPlayer channel={key} name={channel.name} />

        <section className="hk-tv-more">
          <p>{channel.line} Free to watch, no account needed.</p>
          <p className="soft">There is more in the humankind app: live shows, events and courses. Start with a free account.</p>
          <a className="hk-tv-join" href={join}>Create a free account</a>
        </section>
      </main>

      <MarketingFooter />

      <style>{`
        .hk-tv-page { min-height:100dvh; background:#05060D; color:#fff; }
        .hk-tv-page main { max-width:1180px; margin:0 auto; padding:0 1rem 3rem; }
        .hk-tv-top { display:flex; align-items:center; gap:1rem; padding:.9rem 1.25rem; max-width:1180px; margin:0 auto; }
        .hk-tv-brand { font-family:'Mont',system-ui,sans-serif; font-weight:900; font-size:1.35rem; letter-spacing:-.01em; color:#fff; text-decoration:none; line-height:1; }
        .hk-tv-mark { height:1.5rem; width:auto; color:#5FD4FF; margin-right:auto; }
        .hk-tv-top nav { display:flex; align-items:center; gap:.9rem; font-size:.875rem; }
        .hk-tv-top nav a { color:rgba(255,255,255,.75); text-decoration:none; white-space:nowrap; }
        .hk-tv-top nav a.join { color:#05060D; background:#5FD4FF; padding:.5rem .95rem; border-radius:999px; font-weight:600; }

        .hk-tv-box { position:relative; width:100%; aspect-ratio:16/9; background:#000; border-radius:14px; overflow:hidden; }
        .hk-tv-box:fullscreen { border-radius:0; aspect-ratio:auto; width:100vw; height:100vh; }
        .hk-tv-video { position:absolute; inset:0; }
        .hk-tv-video iframe { position:absolute !important; inset:0 !important; width:100% !important; height:100% !important; border:0; }
        .hk-tv-cover, .hk-tv-card { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1rem; text-align:center; padding:6%; background:#05060D; }
        .hk-tv-cover p { margin:0; color:rgba(255,255,255,.75); max-width:28rem; }
        .hk-tv-spin { width:64px; height:64px; color:#5FD4FF; animation:hk-tv-turn 2.4s linear infinite; transform-origin:47% 55%; }
        @keyframes hk-tv-turn { to { transform:rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .hk-tv-spin { animation:none; } }

        .hk-tv-card { align-items:flex-start; justify-content:flex-end; text-align:left; background-color:#05060D; background-size:cover; background-position:center; }
        .hk-tv-kicker { font-family:'Mont',system-ui,sans-serif; font-weight:900; letter-spacing:.18em; text-transform:uppercase; font-size:clamp(.7rem,1.6vw,1rem); color:#5FD4FF; }
        .hk-tv-card h2 { margin:0; font-size:clamp(1.1rem,3.4vw,2.4rem); line-height:1.15; max-width:22em; }
        .hk-tv-card ul { list-style:none; margin:0; padding:0; display:grid; gap:.45rem; width:100%; max-width:46rem; }
        .hk-tv-card li { display:flex; justify-content:space-between; gap:1rem; font-size:clamp(.8rem,2vw,1.2rem); }
        .hk-tv-card li strong { font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .hk-tv-card li em { font-style:normal; color:rgba(255,255,255,.6); white-space:nowrap; }
        .hk-tv-card ul.then li { font-size:clamp(.72rem,1.6vw,1rem); color:rgba(255,255,255,.8); }

        .hk-tv-ad { position:absolute; top:3%; left:3%; display:flex; gap:.6rem; align-items:center; padding:.35rem .7rem; border-radius:999px; background:rgba(0,0,0,.62); font-size:clamp(.68rem,1.5vw,.85rem); }
        .hk-tv-ad span + span { padding-left:.6rem; border-left:1px solid rgba(255,255,255,.3); }
        .hk-tv-soon { position:absolute; top:3%; right:3%; padding:.35rem .7rem; border-radius:999px; background:rgba(0,0,0,.62); font-size:clamp(.68rem,1.5vw,.85rem); }
        .hk-tv-pill { display:inline-flex; align-items:center; gap:.5rem; padding:.55rem 1rem; border-radius:999px; border:0; background:#fff; color:#05060D; font:inherit; font-size:.875rem; font-weight:600; text-decoration:none; cursor:pointer; }
        .hk-tv-pill em { font-style:normal; font-weight:400; color:rgba(5,6,13,.6); }
        .hk-tv-go { position:absolute; left:3%; bottom:5%; }
        .hk-tv-sound { position:absolute; left:50%; bottom:8%; transform:translateX(-50%); }
        .hk-tv-tap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.6rem; border:0; background:rgba(5,6,13,.6); color:#fff; font:inherit; font-size:1.05rem; font-weight:600; cursor:pointer; }
        .hk-tv-tap svg { width:72px; height:72px; padding:16px; border-radius:50%; background:#5FD4FF; color:#05060D; }
        .hk-tv-controls { position:absolute; right:2.5%; bottom:4%; display:flex; gap:.4rem; }
        .hk-tv-controls button { display:grid; place-items:center; width:38px; height:38px; border-radius:50%; border:0; background:rgba(0,0,0,.55); color:#fff; cursor:pointer; }
        .hk-tv-controls button:hover { background:rgba(0,0,0,.8); }

        .hk-tv-now { display:flex; align-items:flex-start; gap:.9rem; padding:1.1rem .15rem 0; }
        .hk-tv-live { display:inline-flex; align-items:center; gap:.4rem; margin-top:.2rem; padding:.2rem .55rem; border-radius:6px; background:rgba(255,70,70,.16); color:#ff6b6b; font-size:.72rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
        .hk-tv-live i { width:7px; height:7px; border-radius:50%; background:#ff5252; }
        .hk-tv-now .label { margin:0; font-size:.75rem; letter-spacing:.08em; text-transform:uppercase; color:rgba(255,255,255,.5); min-height:1em; }
        .hk-tv-now h1 { margin:.15rem 0 0; font-size:clamp(1.1rem,2.6vw,1.6rem); line-height:1.25; font-weight:600; }

        .hk-tv-next { margin-top:2rem; }
        .hk-tv-next h2 { margin:0 0 .8rem; font-size:.8rem; letter-spacing:.1em; text-transform:uppercase; color:rgba(255,255,255,.55); font-weight:600; }
        .hk-tv-next ol { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:1rem; }
        .hk-tv-next li { display:grid; gap:.5rem; min-width:0; }
        .hk-tv-next img, .hk-tv-next .blank { width:100%; aspect-ratio:16/9; object-fit:cover; border-radius:10px; background:rgba(255,255,255,.06); display:block; }
        .hk-tv-next time { display:block; font-size:.75rem; color:#5FD4FF; }
        .hk-tv-next strong { display:block; font-size:.9rem; font-weight:500; line-height:1.35; }

        .hk-tv-more { margin-top:2.5rem; padding:1.5rem; border-radius:14px; background:linear-gradient(160deg, rgba(95,212,255,.12), rgba(255,255,255,.03) 70%); border:1px solid rgba(95,212,255,.25); }
        .hk-tv-more p { margin:0; font-size:1rem; line-height:1.5; }
        .hk-tv-more p.soft { margin-top:.35rem; color:rgba(255,255,255,.65); font-size:.9rem; }
        .hk-tv-join { display:inline-block; margin-top:1rem; padding:.65rem 1.2rem; border-radius:999px; background:#5FD4FF; color:#05060D; font-weight:600; font-size:.9rem; text-decoration:none; }

        @media (max-width:640px) {
          .hk-tv-page main { padding:0 0 2.5rem; }
          .hk-tv-top { padding:.75rem .9rem; gap:.7rem; }
          .hk-tv-brand { font-size:1.1rem; }
          .hk-tv-mark { height:1.1rem; }
          .hk-tv-top nav a:not(.join) { display:none; }
          .hk-tv-top nav a.join { padding:.42rem .75rem; font-size:.8rem; }
          .hk-tv-box { border-radius:0; }
          .hk-tv-now, .hk-tv-next, .hk-tv-more { margin-left:.9rem; margin-right:.9rem; }
          .hk-tv-now { padding-left:0; padding-right:0; }
          .hk-tv-next ol { grid-template-columns:repeat(2,minmax(0,1fr)); gap:.8rem; }
          .hk-tv-go { bottom:8%; }
          .hk-tv-controls button { width:34px; height:34px; }
        }
      `}</style>
    </div>
  );
}
