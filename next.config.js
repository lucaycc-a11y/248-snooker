const createNextIntlPlugin = require('next-intl/plugin')

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')
const { baselineHeaders, CROSS_ORIGIN_ASSET_PREFIXES } = require('./lib/security/headers')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Do not advertise the framework (X-Powered-By: Next.js).
  poweredByHeader: false,
  // react-pdf must stay a runtime dependency (not bundled); the report PDF reads its CJK font from assets/fonts.
  serverExternalPackages: ['passkit-generator', '@react-pdf/renderer'],
  outputFileTracingIncludes: {
    '/api/wallet/apple-pass': ['./pass-templates/**/*'],
    '/[locale]/blog/space-pilot-guide': ['./content/pilot-guide/**/*'],
    '/api/admin/report/monthly-pdf': ['./assets/fonts/**/*'],
    '/api/cron/monthly-report': ['./assets/fonts/**/*'],
    // Booking e-mail member card (lib/resend/member-card-image); many routes can send it.
    '/api/**/*': ['./assets/email/**/*', './assets/fonts/**/*'],
  },
  // Next 16 only serves quality 75 unless the others are listed.
  images: { qualities: [72, 75, 80, 85, 90] },
  // React 19 would add `Link: preload` response headers for images; a non-ASCII file
  // name (our Chinese SEO names) makes Node reject the header. Keep them off, as before.
  reactMaxHeadersLength: 0,
  async headers() {
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
    return [
      // Baseline hardening on every response. Keep first: later rules (e.g.
      // /reset-password Referrer-Policy) override these.
      {
        // See lib/security/headers.js (CSP is Report-Only).
        source: '/:path*',
        headers: baselineHeaders(),
      },
      // E-mail images, wallet passes and OG previews are embedded by other
      // sites; relax CORP (same-site by default) for those public trees only.
      ...CROSS_ORIGIN_ASSET_PREFIXES.flatMap((p) => [
        { source: p, headers: [{ key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' }] },
        { source: `${p}/:path*`, headers: [{ key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' }] },
      ]),
      { source: '/:file(.*\\.(?:png|jpg|jpeg|webp|svg|ico|gif))', headers: [{ key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' }] },
      {
        source: '/.well-known/security.txt',
        headers: [
          { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=86400' },
        ],
      },
      // Staging and preview deployments must never be indexed: uat.* shares
      // the production database (and its gate row), *.vercel.app mirrors prod.
      { source: '/:path*', has: [{ type: 'host', value: 'uat.space8.com.hk' }], headers: noindex },
      { source: '/:path*', has: [{ type: 'host', value: '(?<sub>.*)\\.vercel\\.app' }], headers: noindex },
      // Private areas: also disallowed in robots.txt; the header covers links
      // that reach them anyway (robots.txt alone does not prevent indexing).
      ...['/member', '/admin', '/auth', '/login'].flatMap((p) => [
        { source: p, headers: noindex },
        { source: `${p}/:path*`, headers: noindex },
      ]),
      // Password reset carries a token in its URL — never leak it as a referrer.
      {
        source: '/reset-password',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },

      // Static brand/media assets are content-stable: git history shows every
      // file under these trees is added once and never overwritten in place, so
      // a year of immutable caching cannot pin a stale edit. If a design asset
      // must change, change its filename.
      ...['/images', '/logos', '/video', '/gallery', '/fonts'].map((p) => ({
        source: `${p}/:path*`,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      })),
    ]
  },
  async redirects() {
    const locales = ['zh-HK', 'zh-CN', 'en', 'ja']

    return [
      // Retired password pages → the single email-link reset flow (Part B2).
      // Query strings are preserved, so old recovery links still reach the form.
      { source: '/auth/update-password', destination: '/reset-password', permanent: false },
      { source: '/auth/change-password', destination: '/reset-password', permanent: false },
      { source: '/auth/reset-password', destination: '/reset-password', permanent: false },

      // Guides moved to /blog (bare + locale-prefixed)
      { source: '/guides', destination: '/blog', permanent: true },
      { source: '/guides/:slug', destination: '/blog/:slug', permanent: true },
      ...locales.flatMap((locale) => [
        { source: `/${locale}/guides`, destination: `/${locale}/blog`, permanent: true },
        { source: `/${locale}/guides/:slug`, destination: `/${locale}/blog/:slug`, permanent: true },
      ]),

      // /help → /faq (bare + locale-prefixed)
      {
        source: '/help',
        destination: '/faq',
        permanent: true,
        statusCode: 308,
      },
      ...locales.map((locale) => ({
        source: `/${locale}/help`,
        destination: `/${locale}/faq`,
        permanent: true,
        statusCode: 308,
      })),

      // /help/* → /faq (bare + locale-prefixed)
      {
        source: '/help/:path*',
        destination: '/faq',
        permanent: true,
        statusCode: 308,
      },
      ...locales.map((locale) => ({
        source: `/${locale}/help/:path*`,
        destination: `/${locale}/faq`,
        permanent: true,
        statusCode: 308,
      })),

      // /help-center and /help-center/* → /faq (bare + locale-prefixed)
      {
        source: '/help-center',
        destination: '/faq',
        permanent: true,
        statusCode: 308,
      },
      ...locales.map((locale) => ({
        source: `/${locale}/help-center`,
        destination: `/${locale}/faq`,
        permanent: true,
        statusCode: 308,
      })),
      {
        source: '/help-center/:path*',
        destination: '/faq',
        permanent: true,
        statusCode: 308,
      },
      ...locales.map((locale) => ({
        source: `/${locale}/help-center/:path*`,
        destination: `/${locale}/faq`,
        permanent: true,
        statusCode: 308,
      })),

      // /credits → / (bare + locale-prefixed)
      {
        source: '/credits',
        destination: '/',
        permanent: true,
        statusCode: 308,
      },
      ...locales.map((locale) => ({
        source: `/${locale}/credits`,
        destination: `/${locale}`,
        permanent: true,
        statusCode: 308,
      })),
    ]
  },
}

module.exports = withNextIntl(nextConfig)
