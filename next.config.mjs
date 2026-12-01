/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // WAITLIST_URL carries no NEXT_PUBLIC_ prefix but is read in client components (navLinks in
  // src/config/nav.ts, landingContent in src/config/landing.ts), so Next only inlines it into
  // the browser bundle because it is listed here. Remove this and every Log In / Join Waitlist
  // href silently falls back to the default in src/config/site.ts.
  env: {
    WAITLIST_URL: process.env.WAITLIST_URL,
  },
  images: { formats: ["image/avif", "image/webp"] },
  compress: true,
  poweredByHeader: false,
  // `next upgrade --agent` reads this: security releases only (2026-11-23, 16.4.3 -> 16.4.6).
  experimental: { agentUpgrade: "security" },
  // The legal documents moved into the Legal centre (2026-12-01). The first addresses stay as
  // permanent redirects: my.dailyminty.com/terms etc. and older links point at them.
  async redirects() {
    return ["terms", "privacy", "cookies"].map((kind) => ({
      source: `/${kind}`,
      destination: `/legal/${kind}`,
      permanent: true,
    }));
  },
};
export default nextConfig;
