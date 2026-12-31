// Security response headers, shared by next.config.js (CommonJS on purpose:
// next.config.js loads this file before TypeScript is compiled).
//
// CSP is REPORT-ONLY. Every host below comes from code in this repo or from the
// vendor's published CSP guide; nothing is enforced until the reports collected
// at /api/csp-report have been reviewed. See docs/security/csp-rollout.md.

const SUPABASE_FALLBACK = 'https://wqmciwieiqvnswvspdyz.supabase.co' // also hard-coded in app/cam/page.tsx

function supabaseOrigin() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL
  try {
    return raw ? new URL(raw).origin : SUPABASE_FALLBACK
  } catch {
    return SUPABASE_FALLBACK
  }
}

// Stripe.js / Payment Element / Link: https://docs.stripe.com/security/guide#content-security-policy
const STRIPE = {
  script: ['https://js.stripe.com', 'https://*.js.stripe.com', 'https://maps.googleapis.com'],
  frame: ['https://js.stripe.com', 'https://*.js.stripe.com', 'https://hooks.stripe.com', 'https://link.com', 'https://*.link.com'],
  connect: ['https://api.stripe.com', 'https://maps.googleapis.com', 'https://link.com', 'https://*.link.com'],
  img: ['https://*.stripe.com', 'https://*.link.com'],
}

// Google Ads tag (components/analytics/google-tag.tsx, AW-…):
// https://developers.google.com/tag-platform/security/guides/csp
const GOOGLE_ADS = {
  // googleads.g.doubleclick.net: view-through conversion script, seen in local Report-Only testing.
  script: ['https://www.googletagmanager.com', 'https://www.googleadservices.com', 'https://www.google.com', 'https://googleads.g.doubleclick.net'],
  img: [
    'https://www.googletagmanager.com', 'https://www.googleadservices.com', 'https://googleads.g.doubleclick.net',
    'https://pagead2.googlesyndication.com', 'https://www.google.com', 'https://www.google.com.hk',
  ],
  connect: [
    'https://www.googletagmanager.com', 'https://www.googleadservices.com', 'https://googleads.g.doubleclick.net',
    'https://pagead2.googlesyndication.com', 'https://www.google.com', 'https://www.google.com.hk', 'https://ad.doubleclick.net',
  ],
  frame: ['https://www.googletagmanager.com'],
}

// reCAPTCHA v3 (app/layout.tsx) and Google Identity Services (components/auth/GoogleSignInButton.tsx).
const GOOGLE_AUTH = {
  script: ['https://www.google.com/recaptcha/', 'https://www.gstatic.com/recaptcha/', 'https://accounts.google.com/gsi/client'],
  frame: ['https://www.google.com/recaptcha/', 'https://recaptcha.google.com/recaptcha/', 'https://accounts.google.com/gsi/'],
  connect: ['https://accounts.google.com/gsi/', 'https://www.google.com/recaptcha/'],
  style: ['https://accounts.google.com/gsi/style'],
}

// Embedded map iframes: app/[locale]/page.tsx, VenueContent.tsx, components/landing/Directions.tsx.
const MAPS_FRAME = ['https://maps.google.com', 'https://www.google.com']

function unique(list) {
  return Array.from(new Set(list))
}

function buildCsp({ isDev = process.env.NODE_ENV !== 'production', reportPath = '/api/csp-report' } = {}) {
  const supabase = supabaseOrigin()
  const supabaseWs = supabase.replace(/^https:/, 'wss:')

  const directives = {
    'default-src': ["'self'"],
    // 'unsafe-inline' stays until nonces are added (Next inline bootstrap + gtag
    // inline snippet). 'unsafe-eval' only for the dev server's HMR.
    'script-src': unique(["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : []), ...STRIPE.script, ...GOOGLE_ADS.script, ...GOOGLE_AUTH.script]),
    'style-src': unique(["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', ...GOOGLE_AUTH.style]),
    'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
    // googleusercontent: Google account avatars (components/layout/Nav.tsx).
    'img-src': unique(["'self'", 'data:', 'blob:', supabase, 'https://*.googleusercontent.com', ...STRIPE.img, ...GOOGLE_ADS.img]),
    // Space Pilot clips are signed Supabase Storage URLs (app/c/[token], app/member/PilotClips.tsx).
    'media-src': ["'self'", 'blob:', supabase],
    'connect-src': unique(["'self'", supabase, supabaseWs, ...STRIPE.connect, ...GOOGLE_ADS.connect, ...GOOGLE_AUTH.connect, ...(isDev ? ['ws:'] : [])]),
    'frame-src': unique(["'self'", ...STRIPE.frame, ...GOOGLE_ADS.frame, ...GOOGLE_AUTH.frame, ...MAPS_FRAME]),
    'worker-src': ["'self'", 'blob:'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    // KPay Alipay H5 hands off with a form POST whose action URL comes from the
    // KPay API (lib/checkout/gateway-handoff.ts). The host is not in code, so it
    // is deliberately NOT guessed here: reports will show it before enforcing.
    'form-action': ["'self'"],
    'frame-ancestors': ["'self'"],
    'report-uri': [reportPath],
    'report-to': ['csp-endpoint'],
  }

  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ')
}

const PERMISSIONS_POLICY = [
  // /cam records video+audio (app/cam/page.tsx); QR scanning also needs the camera.
  'camera=(self)',
  'microphone=(self)',
  'geolocation=()',
  // Apple Pay / Google Pay buttons run inside Stripe's iframes.
  'payment=(self "https://js.stripe.com")',
  'publickey-credentials-get=(self)',
  // Member card tilt uses DeviceOrientationEvent (MemberCardPremier.tsx).
  'accelerometer=(self)',
  'gyroscope=(self)',
  'magnetometer=(self)',
  'screen-wake-lock=(self)',
  'fullscreen=(self)',
  'usb=()',
  'serial=()',
  'hid=()',
  'bluetooth=()',
  'midi=()',
  'display-capture=()',
  'browsing-topics=()',
].join(', ')

// HSTS: includeSubDomains is safe — the only names in public CT logs
// (www, uat, kpay-proxy) all serve HTTPS. NOT preloaded: a *.space8.com.hk
// wildcard certificate exists, so unlisted subdomains cannot be ruled out, and
// preload is very slow to undo.
const HSTS = 'max-age=63072000; includeSubDomains'

function baselineHeaders() {
  return [
    { key: 'Strict-Transport-Security', value: HSTS },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    // SAMEORIGIN, not DENY: the admin blog editor previews pages in an iframe.
    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: PERMISSIONS_POLICY },
    // allow-popups: Google sign-in and Stripe 3DS/wallet popups must keep window.opener.
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
    { key: 'Cross-Origin-Resource-Policy', value: 'same-site' },
    { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
    { key: 'Reporting-Endpoints', value: 'csp-endpoint="/api/csp-report"' },
    { key: 'Content-Security-Policy-Report-Only', value: buildCsp() },
  ]
}

// Assets other sites legitimately embed: e-mail images (lib/resend), wallet
// passes, OG previews. They must stay loadable cross-origin.
const CROSS_ORIGIN_ASSET_PREFIXES = ['/images', '/logos', '/icons', '/wallet', '/favicon', '/.well-known']

module.exports = { buildCsp, baselineHeaders, PERMISSIONS_POLICY, HSTS, CROSS_ORIGIN_ASSET_PREFIXES }
