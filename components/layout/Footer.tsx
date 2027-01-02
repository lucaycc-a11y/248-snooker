'use client'

import Copyright from '@/components/layout/Copyright'
import { Link, usePathname } from '@/i18n/navigation'
import { ENABLED_LOCALES } from '@/i18n/enabled-locales'
import { rememberLanguage } from '@/lib/i18n/device-language'
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { tokens } from '@/app/styles/tokens'
import { useTranslations, useLocale } from 'next-intl'
import { Logo } from '@/components/brand'
import { SITE_CONTACT } from '@/lib/site/contact'
import { MAPS_URL } from '@/lib/site/nap'
import { venueMapSrc } from '@/lib/site/map-image'
import { GUIDES_PUBLIC } from '@/lib/guides/config'
import { SPACEPILOT_PUBLIC } from '@/lib/seo/spacepilot'
import { useIsAdmin } from '@/lib/feature/use-is-admin'
import { DEMO_ON_SPACE_PILOT, demoPublic } from '@/lib/feature/demo-release'
import { BrandText } from '@/components/shared/brand-text'

const WHATSAPP_URL = SITE_CONTACT.whatsappUrl
const INSTAGRAM_URL = 'https://instagram.com/space8.com.hk'
// Each language is written in its own script, so these are not translated.
const LANGUAGE_NAMES = { 'zh-HK': '繁中', 'zh-CN': '简中', en: 'English' } as const

export default function Footer() {
  const t = useTranslations()
  const locale = useLocale()
  const pathname = usePathname()
  const isAdmin = useIsAdmin()
  const showDemo = demoPublic() || isAdmin

  const navLinks: { label: string; href: string }[] = [
    { label: t('nav.book'), href: '/book' },
    { label: t('nav.venue'), href: '/venue' },
    { label: t('nav.about'), href: '/about' },
    ...(GUIDES_PUBLIC || isAdmin ? [{ label: t('nav.blog'), href: '/blog' }, { label: t('pilotGuide.link'), href: '/blog/space-pilot-guide' }] : []),
    { label: t('nav.membership'), href: '/membership' },
    { label: t('nav.faq'), href: '/faq' },
    ...(DEMO_ON_SPACE_PILOT && SPACEPILOT_PUBLIC && showDemo ? [{ label: t('footer.scoreboard'), href: '/spacepilot/scoreboard' }] : []),
    { label: t('footer.legal'), href: '/legal' },
    { label: t('footer.privacy'), href: '/privacy' },
  ]
  // Everything from the legal link on goes in the second group.
  const legalStart = navLinks.findIndex((link) => link.href === '/legal')
  return (
    <footer
      data-nav-theme="dark"
      className="footer-root px-6 md:px-8"
      style={{
        backgroundColor: tokens.colors.bg,
        borderTop: `1px solid ${tokens.colors.border}`,
        // position:relative is the anchor for the absolute background layer
        // below; overflow:hidden clips the giant wordmark so it can never
        // bleed past the footer's own box onto another section.
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* ── Background layer: giant decorative "SPACE8" wordmark ──────────────
          DOM-first child, position:absolute inset:0, z-index:0 — a pure
          backdrop that sits *behind* every other footer element (all of which
          live in the z-index:1 content wrapper). Its own overflow:hidden +ol
          the footer's guarantees the artwork is always clipped to the footer
          box. Uses the official wordmark SVG (never CSS-simulated text, which
          drifts on kerning and overlaps other text layers). The mask fades the
          artwork toward the TOP so its faint edge — not its dense body — is
          what sits behind the copyright row, and the copyright row's own
          bottom padding keeps clear of the dense band entirely. */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        <img
          src="/logos/logo-white-horizontal.svg"
          alt={t('footerExtra.logo_alt')}
          style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '92%',
            maxWidth: 1400,
            height: 'auto',
            opacity: 0.12,
            // Densest at the bottom edge, fading out toward the top so the
            // copyright/links sitting above it overlap only the faint tail.
            WebkitMaskImage: 'linear-gradient(to top, #000 0%, rgba(0,0,0,0.4) 45%, transparent 100%)',
            maskImage: 'linear-gradient(to top, #000 0%, rgba(0,0,0,0.4) 45%, transparent 100%)',
            userSelect: 'none',
          }}
        />
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Top — SVG logo + social icons */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <Logo variant="full" theme="dark" size={39} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="si-message"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                color: tokens.colors.textMuted,
              }}
            >
              <MessageCircle size={22} strokeWidth={1.75} />
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="si-instagram"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                color: tokens.colors.textMuted,
              }}
            >
              <Instagram size={22} strokeWidth={1.75} />
            </a>
          </div>
        </div>

        {/* Contact + SEO — same two-column layout as before */}
        <div
          style={{
            marginTop: '32px',
            paddingTop: '28px',
            borderTop: `1px solid ${tokens.colors.border}`,
            display: 'flex',
            flexWrap: 'wrap',
            gap: '32px 48px',
          }}
        >
          <section style={{ minWidth: '260px', flex: '1 1 320px' }}>
            <div
              data-cms-key="footer.contact_title"
              className="font-label"
              style={{
                fontSize: '13px',
                color: tokens.colors.textMuted,
                marginBottom: '16px',
              }}
            >
              {t('footer.contact_title')}
            </div>
            <div style={{ marginBottom: '20px' }}>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('footer.map_cta')}
                style={{ display: 'block', width: '100%', maxWidth: '320px' }}
              >
                {/* Public map: building level only, no floor/unit (see lib/site/nap.ts). */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={venueMapSrc(locale, 'public')}
                  alt={t('footer.address')}
                  width={320}
                  height={230}
                  loading="lazy"
                  style={{ display: 'block', width: '100%', height: 'auto', borderRadius: '14px', border: `1px solid ${tokens.colors.border}` }}
                />
              </a>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '16px' }}>
              <span className="si-pin"><MapPin size={16} strokeWidth={1.75} style={{ color: tokens.colors.textMuted, flexShrink: 0, marginTop: 2 }} /></span>
              <div>
                <div data-cms-key="footer.address" style={{ fontSize: '14px', color: tokens.colors.text, lineHeight: 1.6 }}>
                  {t('footer.address')}
                </div>
                <div data-cms-key="footer.directions" style={{ fontSize: '13px', color: tokens.colors.textMuted, marginTop: 4, lineHeight: 1.6 }}>
                  {t('footer.directions')}
                </div>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cms-key="footer.map_cta"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    minHeight: 44,
                    marginTop: 2,
                    fontSize: '13px',
                    color: tokens.colors.link,
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                  }}
                >
                  {t('footer.map_cta')}
                </a>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span className="si-clock"><Clock size={16} strokeWidth={1.75} style={{ color: tokens.colors.textMuted, flexShrink: 0 }} /></span>
              <span data-cms-key="footer.hours" style={{ fontSize: '13px', color: tokens.colors.textMuted }}>
                {t('footer.hours')}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '12px' }}>
              <span className="si-phone"><Phone size={16} strokeWidth={1.75} style={{ color: tokens.colors.textMuted, flexShrink: 0 }} /></span>
              <a
                href={`tel:+${SITE_CONTACT.phoneDigits}`}
                data-cms-key="footer.phone_label"
                style={{
                  fontSize: '13px',
                  color: tokens.colors.textMuted,
                  textDecoration: 'none',
                  minHeight: 44,
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                {SITE_CONTACT.phone}
              </a>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '12px' }}>
              <span className="si-mail"><Mail size={16} strokeWidth={1.75} style={{ color: tokens.colors.textMuted, flexShrink: 0 }} /></span>
              <a
                href={`mailto:${SITE_CONTACT.email}`}
                data-cms-key="footer.email_label"
                style={{
                  fontSize: '13px',
                  color: tokens.colors.textMuted,
                  textDecoration: 'none',
                  minHeight: 44,
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                {SITE_CONTACT.email}
              </a>
            </div>
          </section>

          <section
            itemScope
            itemType="https://schema.org/LocalBusiness"
            style={{
              minWidth: '260px',
              flex: '1 1 320px',
              border: `1px solid ${tokens.colors.border}`,
              borderRadius: '14px',
              padding: '20px',
              alignSelf: 'flex-start',
            }}
          >
            <h2
              data-cms-key="footer.seo_title"
              itemProp="name"
              style={{
                fontSize: '14px',
                fontWeight: 500,
                color: tokens.colors.text,
                margin: '0 0 14px',
                lineHeight: 1.5,
              }}
            >
              {t('footer.seo_title')}
            </h2>
            <div
              data-cms-key="footer.seo_blurb"
              itemProp="description"
              style={{
                fontSize: '13px',
                color: tokens.colors.textMuted,
                lineHeight: 1.75,
                margin: 0,
                maxWidth: '46ch',
              }}
            >
              {locale === 'zh-HK' && (
                <>
                  <div style={{ marginBottom: '8px' }}>
                    SPACE8 是香港新蒲崗自助無煙智能中式桌球球室，
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    兩間1T獨立球室，
                    <span style={{ fontWeight: 500 }}>每日 06:00 至 24:00 營業</span>
                    。
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <span style={{ fontWeight: 500 }}>網上預訂、二維碼自助入場</span>
                    。專業設備，智能系統，聚光在桌球本身。
                  </div>
                  <div>
                    <span style={{ fontWeight: 500 }}>鄰近鑽石山和啟德地鐵站</span>
                    ，方便停車。
                  </div>
                </>
              )}
              {locale === 'zh-CN' && (
                <>
                  <div style={{ marginBottom: '8px' }}>
                    SPACE8 是香港新蒲岗自助无烟智能中式桌球球室，
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    两间1T独立球室，
                    <span style={{ fontWeight: 500 }}>每日 06:00 至 24:00 营业</span>
                    。
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <span style={{ fontWeight: 500 }}>网上预订、二维码自助入场</span>
                    。专业设备，智能系统，聚光在桌球本身。
                  </div>
                  <div>
                    <span style={{ fontWeight: 500 }}>邻近钻石山和启德地铁站</span>
                    ，方便停车。
                  </div>
                </>
              )}
              {locale === 'en' && (
                <>
                  <div style={{ marginBottom: '8px' }}>
                    SPACE8 is a self-service, smoke-free, smart Chinese pool room in San Po Kong, Hong Kong.
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    Two private 1T rooms,
                    <span style={{ fontWeight: 500 }}> open daily 06:00–24:00</span>
                    .
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <span style={{ fontWeight: 500 }}>Book online, enter by QR code</span>
                    . Professional equipment, smart systems — all focus on the game itself.
                  </div>
                  <div>
                    <span style={{ fontWeight: 500 }}>Conveniently located near Diamond Hill and Kai Tak MTR stations</span>
                    {' '}with nearby parking.
                  </div>
                </>
              )}
            </div>
            <meta itemProp="address" content={t('footer.address')} />
            <meta itemProp="openingHours" content="Mo-Su 06:00-24:00" />
          </section>
        </div>

        {/* Nav links — main nav + legal links in separate groups */}
        <nav className="footer-links">
          <div className="footer-link-group">
            <span className="footer-link-group-label">{t('footer.group_nav_label')}</span>
            <div className="footer-links-row">
              {navLinks.slice(0, legalStart).map((link) => (
                <Link key={link.href} href={link.href} className="footer-link">
                  <BrandText text={link.label} />
                </Link>
              ))}
            </div>
          </div>
          <div className="footer-link-group">
            <span className="footer-link-group-label">{t('footer.group_legal_label')}</span>
            <div className="footer-links-row">
              {navLinks.slice(legalStart).map((link) => (
                <Link key={link.href} href={link.href} className="footer-link">
                  <BrandText text={link.label} />
                </Link>
              ))}
            </div>
          </div>
          {ENABLED_LOCALES.length > 1 ? (
            <div className="footer-link-group">
              <span className="footer-link-group-label" data-cms-key="footer.language">{t('footer.language')}</span>
              <div className="footer-links-row">
                {ENABLED_LOCALES.map((code) => (
                  <Link
                    key={code}
                    href={pathname}
                    locale={code}
                    onClick={() => rememberLanguage(code)}
                    hrefLang={code}
                    lang={code}
                    aria-current={code === locale ? 'true' : undefined}
                    className="footer-link"
                  >
                    {LANGUAGE_NAMES[code]}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </nav>
        <style jsx>{`
          .footer-links {
            margin-top: 40px;
            padding-top: 28px;
            border-top: 1px solid ${tokens.colors.border};
            display: flex;
            flex-direction: column;
            gap: 20px;
          }
          .footer-link-group {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .footer-link-group-label {
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            color: ${tokens.colors.textFaint};
          }
          .footer-links-row {
            display: flex;
            flex-wrap: wrap;
            gap: 4px 24px;
          }
          .footer-links :global(.footer-link) {
            display: inline-flex;
            align-items: center;
            min-height: 44px;
            font-size: 14px;
            color: ${tokens.colors.textMuted};
            text-decoration: none;
          }
          .footer-links :global(.footer-link):hover {
            color: ${tokens.colors.text};
          }
          .footer-links :global(.footer-link[aria-current='true']) {
            color: ${tokens.colors.text};
            font-weight: 700;
            text-decoration: underline;
            text-underline-offset: 6px;
          }
          @media (min-width: 768px) {
            .footer-links {
              flex-direction: row;
              justify-content: center;
              gap: 48px;
            }
            .footer-link-group {
              gap: 12px;
            }
            .footer-links-row {
              gap: 8px 32px;
            }
          }
        `}</style>
        <style jsx global>{`
          /* Top padding matches the old py-12 (48px). Bottom padding is larger
             and viewport-scaled so the copyright row always clears the giant
             wordmark's dense bottom band — the wordmark grows with viewport
             width, so the clearance grows with it. */
          .footer-root {
            padding-top: 48px;
            padding-bottom: clamp(72px, 16vw, 200px);
          }
        `}</style>

        {/* ── Payment badge ──────────────────────────────────────── */}
        <div
          style={{
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: `1px solid ${tokens.colors.border}`,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '5px 10px',
              border: '1px solid rgba(255,255,255,0.7)',
              borderRadius: '4px',
              opacity: 0.7,
            }}
          >
            <span
              data-cms-key="footer.powered_by"
              style={{ fontSize: '11px', fontWeight: 600, color: '#fff', lineHeight: 1, letterSpacing: '0.01em' }}
            >
              {t('footer.powered_by')}
            </span>
            <img
              src="/logos/kpay-logo.svg"
              alt="KPay"
              style={{ height: '14px', width: 'auto', display: 'block' }}
            />
          </div>
        </div>

        {/* Bottom row — simplified copyright + legal links */}
        <div
          style={{
            marginTop: '24px',
            paddingTop: '24px',
            borderTop: `1px solid ${tokens.colors.border}`,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px 24px',
          }}
        >
          <p
            style={{
              fontSize: '13px',
              color: tokens.colors.textFaint,
              margin: 0,
            }}
          >
            <Copyright />
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
            }}
          >
            <Link
              href="/legal"
              data-cms-key="footer.legal"
              style={{
                fontSize: '13px',
                color: tokens.colors.textFaint,
                textDecoration: 'none',
              }}
            >
              {t('footer.legal')}
            </Link>
            <Link
              href="/privacy"
              data-cms-key="footer.privacy"
              style={{
                fontSize: '13px',
                color: tokens.colors.textFaint,
                textDecoration: 'none',
              }}
            >
              {t('footer.privacy')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
