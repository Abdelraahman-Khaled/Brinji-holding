import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  experimental: {
    // Job applications post a CV (max 5 MB) through a Server Action
    serverActions: { bodySizeLimit: "6mb" },
    // Pages read the database at request time (see src/lib/data.ts), so by default every click went back to
    // the server and re-showed the loading skeleton. Keep visited pages in the browser's router cache for
    // 5 minutes: going back to a page is instant. A full reload always shows the latest content.
    staleTimes: { dynamic: 300 },
  },
  partialPrefetching: true,
  images: {
    // WebP only: next/image encodes AVIF at 5/8 of the requested quality (q90 → 56), which smears the soft
    // gradients and fine edges of the XD artwork. WebP at 90 keeps them while each screen still gets a
    // resized file (the size saving comes from the width, not from the quality).
    formats: ["image/webp"],
    qualities: [90],
    // Optimized copies are kept 30 days. Uploads have UUID names and a rebuild starts with an empty cache,
    // so a long TTL never serves a stale image.
    minimumCacheTTL: 2592000,
  },
  async headers() {
    return [
      {
        // Design images from `npm run images`. Not immutable: re-running the script rewrites files under the
        // same names, so browsers keep them 7 days and refresh in the background for 30 more.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
