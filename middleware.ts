import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { routing } from './i18n/routing'
import { updateSession } from './lib/supabase/middleware'
import { getSiteGate } from './lib/gate/config'
import { GATE_COOKIE_NAME, verifyGateCookie } from './lib/gate/cookie'
import { isValidLocale, getActiveLocale, isLocaleEnabled, ALL_LOCALES } from './i18n/enabled-locales'
import { checkOnboardingGate, isOnboardingGatedPath, type OnboardingRow } from './lib/auth/onboarding-gate'

const intlMiddleware = createMiddleware(routing)

// Public routes that have localized ([locale]) variants. Everything else
// (admin, auth, member, login, maintenance, api, static) is single-language
// and must bypass the intl rewrite so it keeps resolving at the root.
const LOCALIZED_ROOTS = ['book', 'pricing', 'about', 'faq', 'legal', 'terms', 'privacy', 'blog', 'venue', 'membership', 'value', 'spacepilot']

// Routes that must never be rewritten by intl middleware.
const BYPASS_PREFIXES = ['/api', '/auth', '/admin', '/member', '/pay', '/login', '/reset-password', '/maintenance', '/coming-soon', '/style-guide-preview']

// Non-localized, single-segment pages outside BYPASS_PREFIXES. Unknown
// single segments would otherwise stream the [locale] home shell with 200.
const ROOT_PAGES = new Set([
  '404-test', 'admin-shell-preview', 'cam', 'extend', 'hero-preview', 'join', 'uat-gate',
])

// Routes the site gate never blocks: admin (needs to reach the toggle even
// while gated), the API (the gate's own verify/waitlist endpoints live here,
// plus webhooks/auth callbacks that must always work), and the gate's own
// coming-soon page (blocking it would redirect-loop). Also includes /uat-gate
// for UAT domain visitors.
const GATE_BYPASS_PREFIXES = ['/api', '/admin', '/auth', '/member', '/coming-soon', '/maintenance', '/uat-gate', '/style-guide-preview']

function clientIp(request: NextRequest): string {
  const fwd = request.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

async function checkSiteGate(request: NextRequest): Promise<NextResponse | null> {
  if (GATE_BYPASS_PREFIXES.some((p) => request.nextUrl.pathname.startsWith(p))) return null

  // Local-dev escape hatch: set DISABLE_SITE_GATE=1 in .env.local to skip the
  // gate. Only ever set this locally — production must never define it.
  if (process.env.DISABLE_SITE_GATE === '1') return null

  const { config, whitelist } = await getSiteGate()
  if (!config.enabled) return null

  const ip = clientIp(request)

  // IP whitelist bypass — access granted, log it
  if (whitelist.includes(ip)) {
    // Log successful whitelist access (fire-and-forget, don't block the request)
    logGateAccess(ip, 'whitelist', request.nextUrl.pathname).catch((err) =>
      console.error('[gate] log failed', err)
    )
    return null
  }

  // Check for valid bypass cookie — version must match current DB value so a
  // password change immediately invalidates all previously issued cookies.
  const secret = process.env.GATE_COOKIE_SECRET
  const cookie = request.cookies.get(GATE_COOKIE_NAME)?.value
  if (secret && cookie && (await verifyGateCookie(cookie, secret, config.passwordVersion))) {
    // Valid cookie — access granted
    return null
  }

  // No valid bypass — redirect to maintenance page with 503 status
  // Log denied access attempt (fire-and-forget)
  logGateAccess(ip, 'denied', request.nextUrl.pathname).catch((err) =>
    console.error('[gate] log failed', err)
  )

  // Detect if this is the UAT domain
  const host = request.headers.get('host') || ''
  const isUatDomain = host.includes('uat.space8.com.hk')

  const url = request.nextUrl.clone()
  // UAT domain visitors go to /uat-gate (which redirects to production after 3s)
  // Production domain visitors go to /maintenance/kpay (the KPay upgrade notice)
  url.pathname = isUatDomain ? '/uat-gate' : '/maintenance/kpay'
  url.search = ''

  // Return 307 Temporary Redirect with Retry-After header
  const response = NextResponse.redirect(url, { status: 307 })
  response.headers.set('Retry-After', '3600') // Suggest retry in 1 hour

  // Note: The actual 503 status must be set in the coming-soon page's response
  // since NextResponse.redirect() forces a 3xx status code. The redirect gets
  // the user to the maintenance page; the page itself returns 503.
  return response
}

// Helper to log gate access attempts to site_gate_access_log
async function logGateAccess(
  ip: string,
  method: 'whitelist' | 'password' | 'denied',
  pathname: string
): Promise<void> {
  try {
    const { getLegacyServiceSupabase } = await import('@/lib/supabase/legacy')
    const supabase = getLegacyServiceSupabase()
    await supabase.from('site_gate_access_log').insert({
      ip_address: ip,
      method,
      pathname,
      user_agent: '', // Could extract from request.headers if needed
    })
  } catch (err) {
    // Log failure is non-critical, don't throw
    console.error('[gate] failed to log access', err)
  }
}

// Password gate: redirects authenticated users without a password to /auth/set-password.
// This enforces requirement A: no user may access member pages, booking flow, or
// checkout without first setting a password.
async function checkPasswordGate(
  request: NextRequest,
  response: NextResponse
): Promise<NextResponse | null> {
  const pathname = request.nextUrl.pathname

  // Skip the gate for:
  // - The set-password page itself (would redirect-loop)
  // - Auth/login routes (user needs to reach login to authenticate first)
  // - API routes (webhooks, auth callbacks, change-request endpoints)
  // - Admin (admin login uses separate auth, should not be gated by member password)
  // - Static/public pages
  const GATE_BYPASS = [
    '/auth/set-password',
    '/auth/login',
    '/login',
    '/auth/callback',
    '/auth/app-handoff',
    '/auth/change-password',
    '/auth/change-phone',
    '/api/',
    '/admin',
    '/maintenance',
    '/coming-soon',
    '/_next/',
    '/favicon',
  ]

  if (GATE_BYPASS.some((p) => pathname.startsWith(p))) {
    return null
  }

  // Only gate member-facing pages: /member, /book, checkout (future), etc.
  // Public pages like homepage, pricing, about should not require a password.
  const GATED_PREFIXES = ['/member', '/book']
  if (!GATED_PREFIXES.some((p) => pathname.startsWith(p))) {
    return null
  }

  try {
    // Extract user from the response cookies (the session was just refreshed by updateSession)
    const { createServerClient } = await import('@supabase/ssr')

    // Parse cookies from the response that updateSession just set
    const responseCookies = new Map<string, string>()
    response.headers.getSetCookie().forEach((cookie) => {
      const [nameValue] = cookie.split(';')
      const eq = nameValue.indexOf('=')
      if (eq > 0) responseCookies.set(nameValue.slice(0, eq).trim(), nameValue.slice(eq + 1).trim())
    })

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => {
            // Merge request cookies with fresh response cookies (response takes precedence)
            const allCookies: { name: string; value: string }[] = []
            const requestCookies = request.cookies.getAll()
            const names = new Set([
              ...requestCookies.map((c) => c.name),
              ...responseCookies.keys(),
            ])
            names.forEach((name) => {
              const value = responseCookies.get(name) ?? requestCookies.find((c) => c.name === name)?.value
              if (value) allCookies.push({ name, value })
            })
            return allCookies
          },
          setAll: () => {}, // Read-only
        },
      }
    )

    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Not authenticated → let them through (they'll hit the login page naturally)
    if (!user) return null

    // Check if password is set
    const { getLegacyServiceSupabase } = await import('@/lib/supabase/legacy')
    const service = getLegacyServiceSupabase()
    const { data: status, error: statusError } = await service
      .from('user_password_status')
      .select('password_set')
      .eq('user_id', user.id)
      .maybeSingle<{ password_set: boolean }>()
    // Fail open: a DB blip must not force a user who has a password to set one again.
    if (statusError) {
      console.error('[password-gate] status lookup failed:', statusError.message)
      return null
    }

    // Password not set → check if user authenticated via OAuth
    if (!status?.password_set) {
      // OAuth users (Apple, Google) don't need passwords — allow them through
      // Only redirect if this is a non-OAuth account that hasn't set a password yet
      const { data: authUser, error: authUserError } = await service.auth.admin.getUserById(user.id)
      if (authUserError) {
        console.error('[password-gate] getUserById failed:', authUserError.message)
        return null
      }
      const identities = authUser?.user?.identities || []
      const hasOAuth = identities.some(i => i.provider === 'google' || i.provider === 'apple')

      if (!hasOAuth) {
        // Non-OAuth account without password → redirect to set-password
        const url = request.nextUrl.clone()
        url.pathname = '/auth/set-password'
        url.search = '' // Clear query params
        return NextResponse.redirect(url)
      }
    }

    // Password is set OR user has OAuth → allow through
    return null
  } catch (err) {
    // On error, fail open (don't block access) but log the issue
    console.error('[password-gate] check failed:', err)
    return null
  }
}

// Onboarding gate: a signed-in user whose profile is not complete (Google/email
// signup still missing its second identity) is sent to /login, where AuthCard
// shows the profile step. Runs for /member and /book (incl. locale-prefixed
// /zh-HK/book). Cookies are read from `response` when updateSession just
// refreshed them, else from the request. Fails open; see lib/auth/onboarding-gate.ts.
async function runOnboardingGate(
  request: NextRequest,
  response: NextResponse | null
): Promise<NextResponse | null> {
  const { pathname, search } = request.nextUrl
  if (!isOnboardingGatedPath(pathname)) return null

  const fresh = new Map<string, string>()
  response?.headers.getSetCookie().forEach((cookie) => {
    const [nameValue] = cookie.split(';')
    const eq = nameValue.indexOf('=')
    if (eq > 0) fresh.set(nameValue.slice(0, eq).trim(), nameValue.slice(eq + 1).trim())
  })

  const target = await checkOnboardingGate(pathname, search, {
    getUserId: async () => {
      const { createServerClient } = await import('@supabase/ssr')
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            getAll: () => {
              const merged = new Map(request.cookies.getAll().map((c) => [c.name, c.value]))
              fresh.forEach((v, k) => merged.set(k, v))
              return Array.from(merged, ([name, value]) => ({ name, value })).filter((c) => c.value)
            },
            setAll: () => {}, // Read-only
          },
        }
      )
      const { data: { user } } = await supabase.auth.getUser()
      return user?.id ?? null
    },
    isActiveAdmin: async (userId) => {
      const { getLegacyServiceSupabase } = await import('@/lib/supabase/legacy')
      const { data } = await getLegacyServiceSupabase()
        .from('admin_users')
        .select('id')
        .eq('user_id', userId)
        .eq('is_active', true)
        .maybeSingle()
      return data !== null
    },
    getOnboarding: async (userId) => {
      const { getLegacyServiceSupabase } = await import('@/lib/supabase/legacy')
      const { data, error } = await getLegacyServiceSupabase()
        .from('users')
        .select('onboarding_status, profile_complete')
        .eq('id', userId)
        .maybeSingle<OnboardingRow>()
      if (error) throw new Error(`users lookup: ${error.message}`)
      return data
    },
  })

  return target ? NextResponse.redirect(new URL(target, request.url)) : null
}

// Admin-only wording preview: closed locales (en, zh-CN) are open to signed-in,
// ACTIVE admins so new wording can be reviewed on the real site before it goes
// public. Same rule as lib/uat/admin-auth.ts (is_active = true), but built on
// request cookies because middleware cannot use next/headers. Any failure
// counts as "not admin" (fail closed).
async function isActiveAdminRequest(request: NextRequest): Promise<boolean> {
  try {
    const { createServerClient } = await import('@supabase/ssr')
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => request.cookies.getAll(), setAll: () => {} } },
    )
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return false

    const { getServiceSupabase } = await import('@/lib/supabase/service')
    const { data } = await getServiceSupabase()
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()
    return !!data
  } catch (err) {
    console.error('[wording-preview] admin check failed', err)
    return false
  }
}

function isLocalized(pathname: string): boolean {
  // Never rewrite auth/api routes — the OAuth callback must resolve as-is.
  // Segment-exact match: '/member' must NOT swallow '/membership' (a public
  // localized page) — plain startsWith did, which 404'd /membership.
  if (BYPASS_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return false

  const segments = pathname.split('/').filter(Boolean)

  // Check if first segment is ANY valid locale (enabled or closed)
  if (segments[0] && ALL_LOCALES.includes(segments[0] as typeof ALL_LOCALES[number])) {
    return true
  }

  // strip a leading locale prefix
  const stripped = pathname.replace(
    new RegExp(`^/(${ALL_LOCALES.join('|')})(?=/|$)`),
    '',
  )
  const seg = stripped.split('/').filter(Boolean)[0]
  // homepage or one of the localized roots
  return seg === undefined || LOCALIZED_ROOTS.includes(seg)
}

export async function middleware(request: NextRequest) {
  // The style-guide is a mock-only acceptance surface and intentionally does
  // not require an authenticated admin session.
  if (request.nextUrl.pathname === '/admin/style-guide') {
    return NextResponse.rewrite(new URL('/style-guide-preview', request.url))
  }

  const gateRedirect = await checkSiteGate(request)
  if (gateRedirect) return gateRedirect

  // Webhook routes must bypass ALL middleware processing to preserve raw headers
  // (e.g. stripe-signature). NextResponse.next({request}) in updateSession()
  // rebuilds the request and can strip these headers, breaking signature verification.
  if (request.nextUrl.pathname.startsWith('/api/webhooks/')) {
    return NextResponse.next()
  }

  // Redirect closed locales (zh-CN, en) to zh-HK equivalent
  const segments = request.nextUrl.pathname.split('/').filter(Boolean)
  const isClosedLocalePath =
    !!segments[0] && isValidLocale(segments[0]) && !isLocaleEnabled(segments[0])
  if (isClosedLocalePath) {
    // Admins may preview closed locales; everyone else is redirected as before.
    if (!(await isActiveAdminRequest(request))) {
      // Closed locale detected — redirect to zh-HK equivalent
      const url = request.nextUrl.clone()
      // Remove the closed locale prefix: /en/book → /book
      url.pathname = '/' + segments.slice(1).join('/')
      // 302, not 301: a permanent redirect would be cached by browsers and
      // keep an admin out of the preview after they sign in.
      return NextResponse.redirect(url, { status: 302 })
    }
  }

  // Non-localized routes (/api, /auth, /admin, /member, /login, /maintenance) are
  // exactly the auth-sensitive ones — refresh the Supabase session here so a
  // single token rotation happens before any handler/RSC calls getUser(). This
  // is what kills the intermittent 401 (concurrent getUser() calls racing on the
  // one-time refresh token). Localized public pages don't touch auth, so they go
  // straight to the intl rewrite and never pay the refresh cost.
  if (!isLocalized(request.nextUrl.pathname)) {
    if (segments.length === 1 && !ROOT_PAGES.has(segments[0]) && !BYPASS_PREFIXES.includes(request.nextUrl.pathname)) {
      const target = request.nextUrl.clone()
      target.pathname = '/404-test'
      return NextResponse.rewrite(target, { status: 404, headers: { 'X-Robots-Tag': 'noindex' } })
    }
    const response = await updateSession(request)

    // Password gate: authenticated users without a password are redirected to
    // /auth/set-password (except when already on that page, or on auth/API routes)
    const passwordGateRedirect = await checkPasswordGate(request, response)
    if (passwordGateRedirect) return passwordGateRedirect

    const onboardingRedirect = await runOnboardingGate(request, response)
    if (onboardingRedirect) return onboardingRedirect

    return response
  }

  // /book is localized, so it never reaches the branch above.
  const onboardingRedirect = await runOnboardingGate(request, null)
  if (onboardingRedirect) return onboardingRedirect

  // For localized routes, run intlMiddleware and ensure locale cookie is properly set
  const intlResponse = intlMiddleware(request)

  // Ensure NEXT_LOCALE cookie has correct flags for client-side reading
  // (it must NOT be HttpOnly so the language switcher can read it)
  const localeCookie = intlResponse.cookies.get('NEXT_LOCALE')
  if (localeCookie) {
    intlResponse.cookies.set('NEXT_LOCALE', localeCookie.value, {
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      httpOnly: false, // MUST be false for client-side language switcher
      maxAge: 31536000, // 1 year
    })
  }

  if (isClosedLocalePath) {
    // Preview pages must never be indexed or cached by shared caches.
    intlResponse.headers.set('X-Robots-Tag', 'noindex, nofollow')
    intlResponse.headers.set('Cache-Control', 'private, no-store')
  }

  return intlResponse
}

export const config = {
  // Skip Next internals and any path with a file extension.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
