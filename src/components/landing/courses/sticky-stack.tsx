// src/components/landing/courses/sticky-stack.tsx
//
// The libraries on /hi/courses, one large panel each, taken one after another as the page is scrolled: a panel stays
// in place at the top while the next one slides up over it (John 12/12, of mindvalley.com: "see how mindvalley goes
// through each cat. while you are scrolling down - we should do that").
//
// The panels are drawn on the server (the page); this only places them. A panel taller than the window must not
// stay put until its last row has been seen, so each one's resting place is worked out from its own height: at the
// top bar when it fits, higher up (out of sight above) by exactly what does not fit when it is taller. On a narrow
// screen, and for anyone who asks for less motion, the panels simply follow one another.
"use client";

import { useEffect, useRef } from "react";

/** under the site's top bar */
const TOP = 76;
const GAP = 20;

export function StickyStack({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const panels = Array.from(el.querySelectorAll<HTMLElement>("[data-stack-panel]"));
    const wide = window.matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)");
    const place = () => {
      for (const p of panels) {
        if (!wide.matches) { p.style.position = ""; p.style.top = ""; continue; }
        p.style.position = "sticky";
        p.style.top = `${Math.min(TOP, window.innerHeight - p.offsetHeight - GAP)}px`;
      }
    };
    place();
    const sizes = new ResizeObserver(place);
    panels.forEach((p) => sizes.observe(p));
    window.addEventListener("resize", place);
    wide.addEventListener("change", place);
    return () => { sizes.disconnect(); window.removeEventListener("resize", place); wide.removeEventListener("change", place); };
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
