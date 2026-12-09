import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  experimental: {
    // Job applications post a CV (max 5 MB) through a Server Action
    serverActions: { bodySizeLimit: "6mb" },
  },
  partialPrefetching: true,
  images: {
    // WebP only: next/image encodes AVIF at 5/8 of the requested quality (q90 → 56), which smears the soft
    // gradients and fine edges of the XD artwork. WebP at 90 keeps them while each screen still gets a
    // resized file (the size saving comes from the width, not from the quality).
    formats: ["image/webp"],
    qualities: [90],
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
