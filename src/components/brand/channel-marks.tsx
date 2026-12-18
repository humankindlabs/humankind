// src/components/brand/channel-marks.tsx — a copy of humankind-app's src/components/brand/channel-marks.tsx (the two
// channels' logos, John 12/5), for the homepage's channels section. Change both together.
//
// The two channels' logos (John 12/5, kits in F:\humankind\humankind-ORBIT\ORBIT-Logo-Kit and
// F:\humankind\humankind-ROOT\ROOT-Logo-Kit), drawn from the kits' own shapes so every part can move on its own on
// air: ORBIT's ring and its satellite, ROOT's two O's. One family: the same letters and the same cut O. ORBIT's cut is
// at the upper right with a satellite outside it (up and out); ROOT's second O has the same cut turned half round, at
// the lower left (down, into the ground). Colour comes from the text colour (fill: currentColor).
//
// Parts carry class names (…-ring, …-sat, …-letters) for the on-air cards' animations.

type MarkProps = { className?: string; title?: string };

/** the cut O, in a 256 square: the ring with its wedge at the upper right */
const CUT_O = "M 230.40647 51.20862 A 128 128 0 1 1 221.40744 40.484 L 172.2332 81.74609 A 64 64 0 1 0 181.23222 92.47071 Z";
const SAT = { cx: 246.73689, cy: 28.36792, r: 14 };

function label(title: string | undefined) {
  return title ? { role: "img" as const, "aria-label": title } : { "aria-hidden": true as const };
}

export function OrbitWordmark({ className, title }: MarkProps) {
  return (
    <svg className={className} viewBox="0 0 1100 343.75" fill="currentColor" fillRule="evenodd" {...label(title)}>
      <g transform="translate(51.66249 43.875)">
        <g className="mk-ring"><path d={CUT_O} /></g>
        <circle className="mk-sat" {...SAT} />
        <g className="mk-letters">
          <path transform="translate(272 0)" d="M 0 0 H 126 A 80 80 0 0 1 146.56661 157.31115 L 213.67503 256 H 136.28 L 71 160 H 64 V 256 H 0 Z M 64 64 H 126 A 16 16 0 0 1 126 96 H 64 Z" />
          <path transform="translate(501.67503 0)" d="M 0 0 H 120 A 80 80 0 0 1 188.06288 122.04098 A 80 80 0 0 1 129 256 H 0 Z M 64 64 H 120 A 16 16 0 0 1 120 96 H 64 Z M 64 160 H 129 A 16 16 0 0 1 129 192 H 64 Z" />
          <path transform="translate(726.67503 0)" d="M 0 0 H 64 V 256 H 0 Z" />
          <path transform="translate(806.67503 0)" d="M 0 0 H 190 V 64 H 127 V 256 H 63 V 64 H 0 Z" />
        </g>
      </g>
    </svg>
  );
}

/** ORBIT's O alone: the ring and its satellite (the channel's bug, bullet and loading mark) */
export function OrbitIcon({ className, title }: MarkProps) {
  return (
    <svg className={className} viewBox="0 0 284 284" fill="currentColor" fillRule="evenodd" {...label(title)}>
      <g transform="translate(6 14)">
        <g className="mk-ring"><path d={CUT_O} /></g>
        <circle className="mk-sat" {...SAT} />
      </g>
    </svg>
  );
}

export function RootWordmark({ className, title }: MarkProps) {
  return (
    <svg className={className} viewBox="0 0 1100 343.75" fill="currentColor" fillRule="evenodd" {...label(title)}>
      <g transform="translate(51.66249 43.875)">
        <g className="mk-letters">
          <path d="M 0 0 H 142.5 A 80 80 0 0 1 163.06661 157.31115 L 230.17503 256 H 152.78 L 87.5 160 H 64 V 256 H 0 Z M 64 64 H 142.5 A 16 16 0 0 1 142.5 96 H 64 Z" />
          <path transform="translate(246.17503 0)" d="M 128 0 A 128 128 0 1 1 128 256 A 128 128 0 1 1 128 0 Z M 128 64 A 64 64 0 1 1 128 192 A 64 64 0 1 1 128 64 Z" />
          <path transform="translate(790.17503 0)" d="M 0 0 H 206.5 V 64 H 135.25 V 256 H 71.25 V 64 H 0 Z" />
        </g>
        <g transform="translate(518.17503 0)"><g className="mk-ring"><path transform="rotate(180 128 128)" d={CUT_O} /></g></g>
      </g>
    </svg>
  );
}

/** ROOT's cut O alone (the channel's bug and bullet) */
export function RootIcon({ className, title }: MarkProps) {
  return (
    <svg className={className} viewBox="0 0 284 284" fill="currentColor" fillRule="evenodd" {...label(title)}>
      <g transform="translate(14 14)"><g className="mk-ring"><path transform="rotate(180 128 128)" d={CUT_O} /></g></g>
    </svg>
  );
}

export type ChannelLook = "orbit" | "root";

/** the look of a channel by its slug: ORBIT is the YouTube station, ROOT the Live Broadcast */
export function channelLookOf(slug: string | null | undefined): ChannelLook | null {
  if (slug === "youtube" || slug === "orbit") return "orbit";
  if (slug === "live-broadcast" || slug === "root") return "root";
  return null;
}

export function ChannelWordmark({ look, className }: { look: ChannelLook; className?: string }) {
  return look === "orbit" ? <OrbitWordmark className={className} /> : <RootWordmark className={className} />;
}
export function ChannelIcon({ look, className }: { look: ChannelLook; className?: string }) {
  return look === "orbit" ? <OrbitIcon className={className} /> : <RootIcon className={className} />;
}
