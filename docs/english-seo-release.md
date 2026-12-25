# Public multilingual SEO release

Traditional Chinese, Simplified Chinese and English are enabled. Navigation, footer and member language selectors are public. The bare homepage uses the browser's primary language or remembered manual preference on the client; explicit locale URLs and deep links are not redirected. Unsupported languages and x-default use zh-HK. Server-side locale detection remains off so crawler responses are deterministic.

## Admin performance

Public language selection does not depend on admin status. Optional preview checks only run for signed-in users, share an in-flight request and expire after 60 seconds; guest pricing preview checks skip auth when there is no session cookie. The UAT development panel loads on demand. All server-side admin protections are unchanged.

## Pre-deployment verification
- Run the full Next.js build, SEO and device-language tests, locale audit, and UAT.
- Verify each language's HTML lang, canonical, title, description, OG/Twitter and structured data. The root layout reads the request locale header; measure rendering/cache performance.
- Verify anonymous visitors can switch languages, direct language URLs stay stable, and user preference persists.
- Verify robots permits /membership and sitemap includes a canonical URL per locale with reciprocal hreflang. UAT remains noindex.
- Check booking, member, login and confirmation email locale retention; do not create real payments during tests.
- Audit Core Web Vitals on mobile and desktop; verify anonymous navigation issues zero /api/member/check-admin requests and admin-only links still appear after authorized login.

After successful production deployment, submit the sitemap to Search Console. No deployment is performed by this patch.
