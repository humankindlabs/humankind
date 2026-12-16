// src/components/homepage/sections/SectionCourses.tsx
//
// Courses on the homepage, under the 24/7 Consciousness Network (John 12/16: "add a course section to the homepage
// under 24/7 Consciousness Network"). Drawn as the live section is, mirrored: the free first course on the left, what
// Learn is on the right, both to the courses page (/hi/courses).
import Link from "next/link";

const COURSES = "/hi/courses";
const COVER = "https://jikugigedrzlnwbtgxyo.supabase.co/storage/v1/object/public/banners/banners/learn/covers/getting-started-with-humankind-v1.jpg";
const LIBRARIES = ["Meditation & Breath", "Consciousness", "Higher Self & Channeling", "Self Development", "Wisdom Traditions", "Money & the Wallet"];

export function SectionCourses() {
  return (
    <section className="hk-courses-section" style={{ padding: "clamp(3rem, 8vw, 6rem) clamp(1rem, 4vw, 2rem)", maxWidth: "1200px", margin: "0 auto" }}>
      <div className="hk-home-split hk-courses-grid" style={{ display: "grid", alignItems: "center", gap: "clamp(2rem, 5vw, 4rem)", gridTemplateColumns: "1fr 1fr" }}>

        {/* The free first course */}
        <Link href={COURSES} className="hk-courses-preview" style={{ textDecoration: "none", display: "block", width: "100%", maxWidth: "640px", margin: "0 auto" }}>
          <div className="hk-courses-card" style={{ position: "relative", borderRadius: "1.5rem", overflow: "hidden", border: "1px solid rgba(12,176,1,0.15)",
            background: "rgba(255,255,255,0.02)", boxShadow: "0 8px 32px rgba(0,0,0,0.4)", transition: "border-color 0.2s, transform 0.2s" }}>
            <div style={{ position: "relative", aspectRatio: "16 / 9", background: "#000" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={COVER} alt="Getting started with humankind, with Lyra and Orion" loading="lazy"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,3,28,0.15)" }}>
                <div style={{ width: "clamp(56px, 12vw, 72px)", height: "clamp(56px, 12vw, 72px)", borderRadius: "50%", background: "rgba(12,176,1,0.85)",
                  display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 32px rgba(12,176,1,0.35)" }}>
                  <span style={{ width: 0, height: 0, borderTop: "10px solid transparent", borderBottom: "10px solid transparent", borderLeft: "16px solid #fff", marginLeft: "4px" }} />
                </div>
              </div>
            </div>
            <div style={{ padding: "0.875rem 1.25rem", display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.06)", gap: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: "0.625rem", fontWeight: 700, padding: "0.2rem 0.5rem", borderRadius: "4px", background: "rgba(12,176,1,0.1)", color: "#4ade80",
                  textTransform: "uppercase", letterSpacing: "0.05em", flexShrink: 0 }}>Free</span>
                <p style={{ fontSize: "0.875rem", fontWeight: 500, color: "rgba(255,255,255,0.8)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0, margin: 0 }}>
                  Getting started with humankind
                </p>
              </div>
              <span style={{ fontSize: "0.8125rem", color: "#0CB001", fontWeight: 500, flexShrink: 0 }}>Start →</span>
            </div>
          </div>
        </Link>

        {/* What Learn is */}
        <div>
          <p className="hk-eyebrow" style={{ color: "#0CB001", marginBottom: "1rem" }}>Learn at humankind</p>
          <h2 style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.75rem)", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.1, marginBottom: "1.25rem", color: "#fff" }}>
            Grow at your own pace.<br />One short lesson at a time.
          </h2>
          <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.5)", lineHeight: 1.75, marginBottom: "1.25rem" }}>
            Guided video courses with our guides, Lyra, Maia and Orion: short lessons, guided practices, quizzes and a certificate for each course. Start with a full course, free, with no account needed.
          </p>
          <ul style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", listStyle: "none", padding: 0, margin: "0 0 2rem" }}>
            {LIBRARIES.map((l) => (
              <li key={l} style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.75)", padding: "0.4rem 0.8rem", borderRadius: "99px", border: "1px solid rgba(255,255,255,0.12)" }}>{l}</li>
            ))}
          </ul>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <Link href={COURSES} className="hk-btn hk-btn-primary" style={{ borderRadius: "99px" }}>Take the first course free</Link>
            <Link href={COURSES} className="hk-btn hk-btn-secondary" style={{ borderRadius: "99px" }}>See the courses</Link>
          </div>
        </div>
      </div>

      <style>{`
        .hk-courses-card:hover { transform: translateY(-2px); border-color: rgba(12,176,1,0.3) !important; }
        @media (max-width: 1023px) {
          .hk-courses-grid { grid-template-columns: 1fr !important; }
          .hk-courses-preview { order: 2; }
        }
        @media (max-width: 640px) {
          .hk-courses-section { padding: 2.5rem 1rem !important; }
          .hk-courses-grid { gap: 2rem !important; }
        }
      `}</style>
    </section>
  );
}
