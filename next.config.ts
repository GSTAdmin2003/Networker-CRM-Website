import type { NextConfig } from "next";

const STATIC_ASSET_CACHE = 'public, max-age=2592000, stale-while-revalidate=604800'

const nextConfig: NextConfig = {
  // Self-hosted via Docker (see Dockerfile) -- standalone output bundles
  // only the files each page actually needs into .next/standalone,
  // instead of shipping the full node_modules tree into the runtime
  // image. Has no effect on the Vercel deployment path if one is ever
  // used again.
  output: 'standalone',
  experimental: {
    globalNotFound: true,
  },
  async headers() {
    return [
      // Form endpoints are not content: keep them out of every index even if a
      // crawler ignores robots.txt and reaches one directly.
      {
        source: '/api/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      // Static brand assets and team photos. Filenames are not content-hashed,
      // so no `immutable`: 30 days fresh, then a week of stale-while-revalidate
      // so a replaced file still propagates without a hard refresh.
      ...['/team/:file*', '/favicon.ico', '/icon.svg'].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: STATIC_ASSET_CACHE }],
      })),
    ]
  },
  images: {
    // Default is 4h. Optimized images are keyed by src+width+quality and the
    // sources change rarely; 31 days. To force a refresh, rename the source
    // file or clear .next/cache/images on the server.
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;
