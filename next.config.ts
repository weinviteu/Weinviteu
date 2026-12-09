import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    // Every occasion together is the templates catalogue.
    return [{ source: '/invitations', destination: '/templates', permanent: true }];
  },
  async headers() {
    return [{
      source: '/template-assets/:path*',
      // Invitation previews have an opaque sandbox origin; fonts and canvas media need CORS.
      // Files are named after their content, so a browser can keep them for good and repeat visits are instant.
      headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }, { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }, {
      // Raw template files still load inside previews but are never the address shown in search.
      source: '/templates/:file(.*\\.html)',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
    }, {
      // robots.txt only stops crawling; this keeps admin screens out of the index even when linked from elsewhere.
      source: '/admin/:path*',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    }, {
      source: '/admin',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    }];
  },
  serverExternalPackages: ['playwright-core', '@sparticuz/chromium', 'sharp'],
  outputFileTracingIncludes: {
    '/api/admin/templates': ['./node_modules/@sparticuz/chromium/bin/**/*'],
  },
  experimental: {
    // Allow a 100 MB template, a 3 MB cover, and multipart form overhead.
    proxyClientMaxBodySize: "105mb",
  },
};

export default config;
