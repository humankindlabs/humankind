// src/components/marketing/marketing-nav.tsx
//
// Client-side marketing nav with cross-domain user widget.
//
// Strategy: use the useHumankindUser hook to fetch user identity from
// app.humankind.center via CORS. While loading, show a subtle skeleton
// in place of the auth buttons (no "Sign in" flash for logged-in users).

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useHumankindUser, clearHumankindUserCache, type HumankindUser } from "@/hooks/use-humankind-user";

const APP_URL = "https://app.humankind.center";

const NAV_LINKS = [
  { label: "Our Vision",         href: "/our-vision" },
  { label: "What is humankind",  href: "/what-is-humankind" },
  { label: "How it works",       href: "/how-it-works" },
  { label: "Courses",            href: "/hi/courses" },
  { label: "Connect",            href: "/connect" },
  { label: "Book the Venue",     href: "https://venue.humankind.center/", external: true },
] as const;

export function MarketingNav() {
  const { user, loading } = useHumankindUser();
  // In a window too narrow for the links in one line they are behind a menu button, never wrapped onto two lines
  // (John 12/18, with a picture of the bar at 970 px: "the menu doesn't look clean in a smaller window"). A phone
  // has the same button, where the links used to be left out altogether.
  const [menu, setMenu] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setMenu(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  return (
    <nav
      ref={navRef}
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        padding: "1rem 1.5rem",
        background: "rgba(0, 3, 28, 0.85)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
      className="hk-marketing-nav"
    >
      {/* Brand */}
      <Link
        href="/"
        style={{
          // brand wordmark: Mont Heavy, app-logo size
          fontFamily: "'Mont', system-ui, sans-serif",
          fontSize: "1.4625rem",
          fontWeight: 900,
          textDecoration: "none",
          letterSpacing: "-0.01em",
          color: "#fff",
          lineHeight: 1,
          flexShrink: 0,
        }}
      >
        humankind
      </Link>

      {/* Center links */}
      <div
        style={{
          display: "flex",
          gap: "1.75rem",
          alignItems: "center",
        }}
        className="hk-marketing-nav-links"
      >
        {NAV_LINKS.map((l) => {
          const style = {
            fontSize: "0.875rem",
            color: "rgba(255,255,255,0.7)",
            textDecoration: "none",
            fontWeight: 500,
            whiteSpace: "nowrap",
          } as const;
          return "external" in l && l.external ? (
            <a key={l.href} href={l.href} target="_blank" rel="noopener" style={style}>
              {l.label}
            </a>
          ) : (
            <Link key={l.href} href={l.href} style={style}>
              {l.label}
            </Link>
          );
        })}
      </div>

      {/* Right side */}
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", minHeight: "44px", flexShrink: 0 }}>
        {loading ? (
          <NavSkeleton />
        ) : user ? (
          <UserWidget user={user} />
        ) : (
          <SignedOutButtons />
        )}
        <button
          type="button"
          className="hk-nav-menu-btn"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          aria-controls="hk-nav-panel"
          onClick={() => setMenu((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {menu ? (
        <div id="hk-nav-panel" className="hk-nav-panel">
          {NAV_LINKS.map((l) =>
            "external" in l && l.external ? (
              <a key={l.href} href={l.href} target="_blank" rel="noopener" onClick={() => setMenu(false)}>{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href} onClick={() => setMenu(false)}>{l.label}</Link>
            ),
          )}
          {/* on a phone the bar has no room for Sign in: it is here */}
          {!loading && !user ? <a className="hk-nav-panel-signin" href={`${APP_URL}/login`}>Sign in</a> : null}
        </div>
      ) : null}

      <style>{`
        .hk-nav-menu-btn { display: none; width: 44px; height: 44px; align-items: center; justify-content: center; flex-shrink: 0; padding: 0; border: 0; border-radius: 50%; background: none; color: rgba(255,255,255,0.85); cursor: pointer; }
        .hk-nav-menu-btn:hover { background: rgba(255,255,255,0.06); }
        .hk-nav-panel { display: none; position: absolute; top: 100%; left: 0; right: 0; flex-direction: column; padding: 0.25rem 1.5rem 0.75rem; background: rgba(0, 3, 28, 0.98); border-bottom: 1px solid rgba(255,255,255,0.08); box-shadow: 0 18px 40px rgba(0,0,0,0.45); }
        .hk-nav-panel a { padding: 0.9rem 0; font-size: 1rem; font-weight: 500; color: rgba(255,255,255,0.85); text-decoration: none; border-top: 1px solid rgba(255,255,255,0.06); }
        .hk-nav-panel a:first-child { border-top: 0; }
        .hk-nav-panel a:hover { color: #fff; }
        .hk-nav-panel a.hk-nav-panel-signin { display: none; }
        /* the links need about 1,150 px in one line beside a signed-in member's name: closer together first, then
           behind the menu button */
        @media (max-width: 1280px) {
          .hk-marketing-nav-links { gap: 1.25rem !important; }
          .hk-user-widget-email { display: none; }
        }
        @media (max-width: 1100px) {
          .hk-marketing-nav-links { display: none !important; }
          .hk-nav-menu-btn { display: inline-flex; }
          .hk-nav-panel { display: flex; }
        }
        @media (max-width: 720px) {
          .hk-user-widget-info { display: none !important; }
        }
        @media (max-width: 480px) {
          .hk-nav-signin { display: none; }
          .hk-nav-panel a.hk-nav-panel-signin { display: block; }
        }
        @keyframes hk-pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </nav>
  );
}

// ────────────────────────────────────────────────────────────────────────
// Loading skeleton — subtle pulsing circle, matches user widget size
// ────────────────────────────────────────────────────────────────────────
function NavSkeleton() {
  return (
    <div
      style={{
        width: "44px",
        height: "44px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.08)",
        animation: "hk-pulse 1.4s ease-in-out infinite",
      }}
      aria-label="Loading"
    />
  );
}

// ────────────────────────────────────────────────────────────────────────
// Signed-out buttons
// ────────────────────────────────────────────────────────────────────────
function SignedOutButtons() {
  return (
    <>
      <a
        href={`${APP_URL}/login`}
        className="hk-nav-signin"
        style={{
          fontSize: "0.875rem",
          color: "rgba(255,255,255,0.7)",
          textDecoration: "none",
          padding: "0.5rem 0.75rem",
          fontWeight: 500,
          whiteSpace: "nowrap",
        }}
      >
        Sign in
      </a>
      <a
        href={`${APP_URL}/register`}
        style={{
          background: "#0CB001",
          color: "#fff",
          padding: "0.5rem 1.125rem",
          borderRadius: "99px",
          fontSize: "0.875rem",
          fontWeight: 600,
          textDecoration: "none",
          whiteSpace: "nowrap",
        }}
      >
        Join Free
      </a>
    </>
  );
}

// ────────────────────────────────────────────────────────────────────────
// Logged-in user widget — avatar + name/email opens the same dropdown menu
// as the app's top bar, with absolute links into app.humankind.center.
// ────────────────────────────────────────────────────────────────────────
function UserWidget({ user }: { user: HumankindUser }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || "humankind member";
  const initial = (user.firstName?.[0] ?? user.email?.[0] ?? "H").toUpperCase();

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const u = user.username ? encodeURIComponent(user.username) : null;
  const paid = user.tier === "online" || user.tier === "full";
  const isAdmin = user.role === "admin" || user.role === "super_admin";
  const canCheckIn = isAdmin || user.role === "host";

  // Prefer THE menu computed by the app (/api/public/me — single source of
  // truth for every property); the local list is only an offline fallback.
  const items: Array<{ href: string; label: string; icon?: string; accent?: string } | "divider"> = user.menu ?? [
    { href: `${APP_URL}/media`, label: "Live Stream", icon: "play" },
    { href: paid && u ? `${APP_URL}/human/${u}/events` : `${APP_URL}/events`, label: "Upcoming Events", icon: "cal" },
    { href: "https://stay.humankind.center/", label: "Stay Listings", icon: "home" },
    ...(u ? [{ href: `${APP_URL}/human/${u}`, label: "Account", icon: "user" }] : []),
    ...(u ? [{ href: `${APP_URL}/people`, label: "People", icon: "people" }] : []),
    ...(paid && u ? [{ href: `${APP_URL}/human/${u}/tickets`, label: "Tickets", icon: "ticket" }] : []),
    ...(u ? [{ href: `${APP_URL}/human/${u}/gov`, label: "Governance", icon: "vote" }] : []),
    ...(u ? [{ href: `${APP_URL}/human/${u}/settings/billing`, label: "Billing", icon: "card" }] : []),
    ...(isAdmin || canCheckIn ? ["divider" as const] : []),
    ...(isAdmin ? [{ href: `${APP_URL}/admin`, label: "Admin", icon: "shield", accent: "#818cf8" }] : []),
    ...(canCheckIn ? [{ href: `${APP_URL}/check-in/kiosk`, label: "Check-in", icon: "checkin", accent: "#34d399" }] : []),
  ];

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="hk-user-widget"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.875rem",
          padding: "0.25rem 0.25rem 0.25rem 0.75rem",
          borderRadius: "99px",
          transition: "background 0.15s",
          background: "none",
          border: "none",
          cursor: "pointer",
        }}
        title="Open menu"
      >
        <div style={{ textAlign: "right", lineHeight: 1.2 }} className="hk-user-widget-info">
          <p style={{ margin: 0, fontSize: "0.875rem", fontWeight: 500, color: "#fff", whiteSpace: "nowrap" }}>{fullName}</p>
          {user.email && (
            <p className="hk-user-widget-email" style={{ margin: 0, fontSize: "0.75rem", color: "rgba(255,255,255,0.5)", whiteSpace: "nowrap" }}>{user.email}</p>
          )}
        </div>

        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatarUrl}
            alt=""
            style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
          />
        ) : (
          <div
            style={{
              width: "44px", height: "44px", borderRadius: "50%", background: "#0CB001",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 600, fontSize: "0.875rem", flexShrink: 0,
            }}
          >
            {initial}
          </div>
        )}
      </button>

      {open && (
        <div
          role="menu"
          style={{
            position: "absolute",
            top: "calc(100% + 0.5rem)",
            right: 0,
            width: "min(280px, calc(100vw - 3rem))",
            background: "rgba(8, 10, 26, 0.98)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "0.75rem",
            overflow: "hidden",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
            zIndex: 100,
          }}
        >
          {items.map((item, i) =>
            item === "divider" ? (
              <div key={`d-${i}`} style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "0.375rem 0" }} />
            ) : (
              <a
                key={item.href}
                href={item.href}
                role="menuitem"
                className="hk-menu-item"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  color: item.accent ?? "rgba(255,255,255,0.85)",
                  textDecoration: "none",
                }}
              >
                <MenuItemIcon name={item.icon ?? "home"} />
                {item.label}
              </a>
            ),
          )}
          <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "0.375rem 0" }} />
          <a
            href={`${APP_URL}/auth/logout`}
            role="menuitem"
            className="hk-menu-item"
            onClick={() => clearHumankindUserCache()}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.75rem 1rem",
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "rgba(255,255,255,0.6)",
              textDecoration: "none",
              transition: "background 0.15s",
            }}
          >
            <MenuItemIcon name="logout" />
            <span>Sign out</span>
          </a>
        </div>
      )}

      <style>{`
        .hk-user-widget:hover { background: rgba(255,255,255,0.05); }
        .hk-menu-item:hover { background: rgba(255,255,255,0.05); }
      `}</style>
    </div>
  );
}

function MenuItemIcon({ name }: { name: string }) {
  const props = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <span style={{ width: "16px", height: "16px", flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      {name === "home" && (
        <svg {...props}><path d="M3 9.5L12 3l9 6.5V20a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2z" /></svg>
      )}
      {name === "cal" && (
        <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
      )}
      {name === "play" && (
        <svg {...props}><polygon points="5 3 19 12 5 21 5 3" /></svg>
      )}
      {name === "ticket" && (
        <svg {...props}><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" /><path d="M13 5v2" /><path d="M13 17v2" /><path d="M13 11v2" /></svg>
      )}
      {name === "vote" && (
        <svg {...props}><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
      )}
      {name === "gear" && (
        <svg {...props}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09c0 .67.39 1.27 1 1.51a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.24.61.84 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
      )}
      {name === "user" && (
        <svg {...props}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
      )}
      {name === "people" && (<svg {...props}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>)}
      {name === "qr" && (
        <svg {...props}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><line x1="14" y1="14" x2="21" y2="14" /><line x1="14" y1="18" x2="18" y2="18" /><line x1="14" y1="21" x2="21" y2="21" /></svg>
      )}
      {name === "shield" && (
        <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
      )}
      {name === "checkin" && (
        <svg {...props}><polyline points="20 6 9 17 4 12" /></svg>
      )}
      {name === "card" && (
        <svg {...props}><rect x="2" y="5" width="20" height="14" rx="2" ry="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>
      )}
      {name === "wallet" && (
        <svg {...props}><path d="M21 7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16V7" /><path d="M16 14h.01" /></svg>
      )}
      {name === "logout" && (
        <svg {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
      )}
    </span>
  );
}
