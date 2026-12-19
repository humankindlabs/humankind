import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.vimeocdn.com" },
      { protocol: "https", hostname: "f.vimeocdn.com" },
      { protocol: "https", hostname: "files.stripe.com" },
      { protocol: "https", hostname: "humankind.center" },
      { protocol: "https", hostname: "app.humankind.center" },
    ],
  },


async redirects() {
    return [
      // Pages migrated to marketing site (humankind.center)
      {
        source: "/events",
        destination: "https://app.humankind.center/events",
        permanent: true,
      },
      {
        source: "/tv",
        destination: "https://app.humankind.center/media",
        permanent: true,
      },
      // ORBIT with no account (/tv/ORBIT) is for people with no account: a visitor who carries the humankind sign-in
      // (the app's session cookie, kept on .humankind.center so every humankind site sees it; whole, or in pieces
      // when it is long) is sent to ORBIT in the app before any page is made (John 12/18: "have the page do it if
      // the user try to go directly to the page while logged in with out showing the page then doing redirect").
      // Temporary, so a browser never remembers it for the same person signed out.
      ...["sb-jikugigedrzlnwbtgxyo-auth-token", "sb-jikugigedrzlnwbtgxyo-auth-token.0"].map((key) => ({
        source: "/tv/:channel(orbit|ORBIT|Orbit)",
        has: [{ type: "cookie" as const, key }],
        destination: "https://app.humankind.center/media/channel/orbit",
        permanent: false,
      })),
      {
        source: "/about-us",
        destination: "https://humankind.center/what-is-humankind",
        permanent: true,
      },
      {
        source: "/terms-of-use",
        destination: "https://humankind.center/terms",
        permanent: true,
      },
      {
        source: "/pricing",
        destination: "https://app.humankind.center/register",
        permanent: true,
      },
      // The ad pages moved under /hi with the other marketing pages (John 11/14). The ads and every shared link
      // keep working: the query (aff, utm_*) rides through the redirect untouched.
      { source: "/join", destination: "/hi/join", permanent: true },
      { source: "/earn", destination: "/hi/earn", permanent: true },
      // the courses page and the Full membership page sit with the other landing pages (John 12/12: "we shouldn't
      // have these pages all over our system")
      { source: "/courses", destination: "/hi/courses", permanent: true },
      { source: "/full-membership", destination: "/hi/full-membership", permanent: true },
      // Auth lives on the app subdomain — bounce these off the marketing root.
      {
        source: "/register",
        destination: "https://app.humankind.center/register",
        permanent: false,
      },
      {
        source: "/login",
        destination: "https://app.humankind.center/login",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
