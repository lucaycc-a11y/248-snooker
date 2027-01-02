/**
 * Booking confirmation e-mail, one language per message (the language the member books in).
 * Images are inline attachments referenced by cid: — mail apps strip data: URIs and SVG.
 */
export type EmailLocale = 'zh-HK' | 'zh-CN' | 'en'

export const toBookingEmailLocale = (value: unknown): EmailLocale =>
  value === 'en' || value === 'zh-CN' ? value : 'zh-HK'

const ZH_HK = {
  title: '預訂已確認', reference: '預訂編號', cardHeading: '你的專屬會員卡', qrHeading: '你的專屬會員QR code',
  cardHint: '到場時出示會員卡，掃描 QR Code 即可開門入場。', openMember: '在會員頁開啟',
  date: '日期', time: '時間', duration: '時長', hours: '小時', total: '總計', payment: '付款方式',
  points: '賺取積分', member: '會員', viewBooking: '查看預訂詳情', address: '場地地址',
  maps: '在 Google Maps 打開 →', findUs: '到達指引', mapAlt: '地圖：泰力工業中心正門及側門',
  step1: '大廈正門', step1d: '從大有街 32 號入口進入。', step2: '側門入口', step2d: '如有需要，可由側面入口進入。',
  step3: 'SPACE8 門口', step3d: '3 樓 05 室，用會員 QR Code 開門。', help: '需要協助？', whatsapp: 'WhatsApp 聯絡我們',
  receipt: '此電郵為交易確認及收據，請妥善保存。', refund: '退款條款', prefs: '管理通知設定',
  qrUnavailable: 'QR Code 暫時無法於電郵顯示，請前往會員頁查看。',
}

type Copy = typeof ZH_HK

export const BOOKING_EMAIL_COPY: Record<EmailLocale, Copy> = {
  'zh-HK': ZH_HK,
  'zh-CN': {
    title: '预订已确认', reference: '预订编号', cardHeading: '你的专属会员卡', qrHeading: '你的专属会员QR code',
    cardHint: '到场时出示会员卡，扫描 QR Code 即可开门入场。', openMember: '在会员页打开',
    date: '日期', time: '时间', duration: '时长', hours: '小时', total: '总计', payment: '付款方式',
    points: '赚取积分', member: '会员', viewBooking: '查看预订详情', address: '场地地址',
    maps: '在 Google Maps 打开 →', findUs: '到达指引', mapAlt: '地图：泰力工业中心正门及侧门',
    step1: '大厦正门', step1d: '从大有街 32 号入口进入。', step2: '侧门入口', step2d: '如有需要，可由侧面入口进入。',
    step3: 'SPACE8 门口', step3d: '3 楼 05 室，用会员 QR Code 开门。', help: '需要协助？', whatsapp: 'WhatsApp 联系我们',
    receipt: '此邮件为交易确认及收据，请妥善保存。', refund: '退款条款', prefs: '管理通知设置',
    qrUnavailable: 'QR Code 暂时无法在邮件中显示，请前往会员页查看。',
  },
  en: {
    title: 'Booking confirmed', reference: 'Reference', cardHeading: 'Your member card', qrHeading: 'Your member QR code',
    cardHint: 'Show this card and scan the QR code to open the door.', openMember: 'Open in member page',
    date: 'Date', time: 'Time', duration: 'Duration', hours: 'hr', total: 'Total', payment: 'Payment',
    points: 'Points earned', member: 'Member', viewBooking: 'View booking', address: 'Venue address',
    maps: 'Open in Google Maps →', findUs: 'How to find us', mapAlt: 'Map: main and side entrances of Laurels Industrial Centre',
    step1: 'Main entrance', step1d: 'Enter from 32 Tai Yau Street.', step2: 'Side entrance', step2d: 'Use the side entrance if needed.',
    step3: 'SPACE8 door', step3d: 'Unit 05, 3/F. Scan your member QR code to open the door.', help: 'Need help?', whatsapp: 'WhatsApp us',
    receipt: 'This e-mail is your confirmation and receipt. Please keep it.', refund: 'Refund policy', prefs: 'Notification settings',
    qrUnavailable: 'The QR code is unavailable in this e-mail. Please open it in your member page.',
  },
}

export const MAP_FILE: Record<EmailLocale, string> = {
  'zh-HK': 's8-map-email.jpg', 'zh-CN': 's8-map-email-zh-cn.jpg', en: 's8-map-email-en.jpg',
}

/** Wallet badge file (Chinese artwork) and the cid names used for inline images. */
export const WALLET_BADGE_FILE = 'add-to-apple-wallet-zh-hk.png'
export const MAP_CONTENT_ID = 'space8-map'
export const WALLET_CONTENT_ID = 'space8-wallet-badge'
export const mapRemoteUrl = (locale: EmailLocale) => `https://space8.com.hk/images/venue/${MAP_FILE[locale]}`
export const walletRemoteUrl = () => `https://space8.com.hk/wallet/${WALLET_BADGE_FILE}`

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** The member card image (name, member ID and QR are part of the picture). */
export const bookingConfirmationMemberCardHtml = (cid: string, locale: EmailLocale) =>
  `<img src="cid:${cid}" alt="${BOOKING_EMAIL_COPY[locale].cardHeading}" width="416" style="display:block;width:100%;max-width:416px;height:auto;margin:0 auto;border:0;" />`

/**
 * "Add to Apple Wallet" (beta) under the card; only sent to wallet-enabled accounts.
 * The Apple badge artwork we hold is Chinese, so English gets a plain button.
 */
export const bookingConfirmationWalletButtonHtml = (locale: EmailLocale) => {
  const link = 'https://space8.com.hk/api/wallet/apple-pass'
  const inner = locale === 'en'
    ? `<a href="${link}" style="display:inline-block;background-color:#000000;border:1px solid #6b6b6b;border-radius:10px;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 22px;">Add to Apple Wallet</a>`
    : `<a href="${link}" style="display:inline-block;text-decoration:none;"><img src="cid:${WALLET_CONTENT_ID}" alt="加至 Apple 銀包" height="48" style="display:block;height:48px;width:auto;border:0;" /></a>`
  return `<div style="margin-top:16px;">${inner}<div style="color:#8a8a8a;font-size:10px;font-weight:700;letter-spacing:2px;margin-top:6px;">BETA</div></div>`
}

/** Fallback when the card cannot be drawn: the QR alone on white, so dark mode cannot invert it. */
export const bookingConfirmationQrImageHtml = (cid: string, locale: EmailLocale = 'zh-HK') =>
  `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="margin:0 auto;background-color:#ffffff;border-radius:16px;"><tr><td bgcolor="#ffffff" style="padding:12px;background-color:#ffffff;border-radius:16px;"><img src="cid:${cid}" alt="${BOOKING_EMAIL_COPY[locale].qrHeading}" width="240" height="240" style="display:block;width:240px;height:240px;border:0;" /></td></tr></table>`

/** Shown instead of the QR when generation/attachment fails — never a broken <img>. */
export const bookingConfirmationQrUnavailableHtml = (locale: EmailLocale) =>
  `<p style="color:#a3a3a3;font-size:13px;margin:0;line-height:1.5;">${BOOKING_EMAIL_COPY[locale].qrUnavailable}</p>`

const row = (label: string, value: string, strong = false) =>
  `<tr><td style="color:#8a8a8a;font-size:13px;padding:7px 0;vertical-align:top;">${label}</td><td style="color:${strong ? '#22c55e' : '#ffffff'};font-size:${strong ? 20 : 14}px;font-weight:${strong ? 700 : 500};text-align:right;padding:7px 0;">${value}</td></tr>`

const step = (n: number, title: string, detail: string) =>
  `<tr><td width="34" style="vertical-align:top;padding:6px 0;"><div style="width:22px;height:22px;border-radius:11px;background-color:#14351f;color:#22c55e;font-size:12px;font-weight:700;line-height:22px;text-align:center;">${n}</div></td><td style="padding:6px 0;"><p style="color:#ffffff;font-size:14px;font-weight:600;margin:0 0 2px;">${title}</p><p style="color:#8a8a8a;font-size:13px;line-height:1.5;margin:0;">${detail}</p></td></tr>`

const section = (inner: string) =>
  `<tr><td style="background-color:#0a0a0a;border:1px solid #1f1f1f;border-radius:20px;padding:24px 20px;">${inner}</td></tr><tr><td style="height:12px;line-height:12px;font-size:0;">&nbsp;</td></tr>`

const heading = (text: string) =>
  `<h2 style="color:#22c55e;font-size:13px;font-weight:700;letter-spacing:1px;margin:0 0 14px;">${text}</h2>`

/** Full e-mail with {{placeholders}} for the booking values. */
export const CHANGE_COPY = {
  'zh-HK': { title: '預訂更改已確認', old: '原有預訂', next: '最新預訂', note: '請按最新時段到場。是次天氣改期維持原價，毋須另行付款。' },
  'zh-CN': { title: '预订更改已确认', old: '原有预订', next: '最新预订', note: '请按最新时段到场。本次天气改期维持原价，无需另行付款。' },
  en: { title: 'Booking change confirmed', old: 'Previous booking', next: 'Updated booking', note: 'Please arrive at the updated time. This weather change keeps your original price. No additional payment is required.' },
}

export function bookingConfirmationTemplate(locale: EmailLocale, changed = false): string {
  const copy = CHANGE_COPY[locale]
  const c = changed ? { ...BOOKING_EMAIL_COPY[locale], title: copy.title } : BOOKING_EMAIL_COPY[locale]
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${c.title}</title>
</head>
<body style="margin:0;padding:0;background-color:#000000;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','PingFang HK','Noto Sans TC',sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#000000;"><tr><td style="padding:32px 12px;">
<table role="presentation" width="100%" align="center" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;">
<tr><td style="text-align:center;padding-bottom:24px;">
  <img src="https://space8.com.hk/logos/space8-logo-email.png" alt="SPACE8" width="140" style="display:inline-block;max-width:140px;height:auto;" />
  <h1 style="color:#ffffff;font-size:26px;font-weight:700;margin:20px 0 6px;">${c.title}</h1>
  <p style="color:#8a8a8a;font-size:13px;margin:0;">${c.reference} <span style="font-family:monospace;letter-spacing:1px;color:#ffffff;">{{humanCode}}</span></p>
</td></tr>
${changed ? section(`<table role="presentation" width="100%">${row(copy.old, '{{previousSlot}}')}${row(copy.next, '{{bookingDate}}<br/>{{startTime}}–{{endTime}} · {{venueDisplayName}}', true)}</table><p style="color:#ccc;font-size:14px;line-height:1.6">${copy.note}</p>`) : ''}
${section(`<div style="text-align:center;">${heading(c.cardHeading)}{{qrImageHtml}}{{walletButtonHtml}}<p style="color:#8a8a8a;font-size:13px;line-height:1.5;margin:14px 0 10px;">${c.cardHint}</p><a href="{{memberEntryUrl}}" style="color:#22c55e;font-size:13px;font-weight:600;text-decoration:none;">${c.openMember} →</a></div>`)}
${section(`<p style="color:#ffffff;font-size:18px;font-weight:700;margin:0 0 10px;">{{venueDisplayName}}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${row(c.date, '{{bookingDate}}')}
${row(c.time, '{{startTime}}–{{endTime}}')}
${row(c.duration, `{{durationHours}} ${c.hours}`)}
${row(c.member, '{{customerName}}<br/><span style="color:#8a8a8a;font-size:12px;">{{customerEmail}}</span>')}
${row(c.payment, '{{paymentMethodIconHtml}}<span style="vertical-align:middle;">{{paymentMethod}}</span>')}
${row(c.points, '+{{pointsEarned}} pts')}
<tr><td colspan="2" style="border-top:1px solid #262626;height:6px;font-size:0;">&nbsp;</td></tr>
${row(c.total, 'HK${{totalPrice}}', true)}
</table>
<div style="text-align:center;margin-top:18px;"><a href="{{bookingDetailUrl}}" style="display:block;background-color:#22c55e;color:#000000;font-size:15px;font-weight:700;text-decoration:none;padding:14px;border-radius:12px;">${c.viewBooking}</a></div>`)}
${section(`${heading(c.address)}{{venueAddressBlockHtml}}<a href="{{googleMapsUrl}}" style="color:#22c55e;font-size:13px;font-weight:600;text-decoration:none;">${c.maps}</a>
<div style="margin-top:20px;">${heading(c.findUs)}<img src="{{mapSrc}}" alt="${c.mapAlt}" width="440" style="display:block;width:100%;max-width:440px;height:auto;border-radius:12px;border:0;margin-bottom:12px;" />
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${step(1, c.step1, c.step1d)}${step(2, c.step2, c.step2d)}${step(3, c.step3, c.step3d)}</table></div>`)}
<tr><td style="text-align:center;padding:12px 0 0;">
  <p style="color:#8a8a8a;font-size:13px;margin:0 0 16px;">${c.help} <a href="https://wa.me/{{whatsappNumber}}" style="color:#25d366;font-weight:600;text-decoration:none;">${c.whatsapp}</a></p>
  <p style="color:#5c5c5c;font-size:11px;line-height:1.7;margin:0;">${changed ? '' : `${c.receipt}<br/>`}<a href="https://space8.com.hk/legal?doc=refund_policy" style="color:#5c5c5c;">${c.refund}</a> · <a href="https://space8.com.hk/member" style="color:#5c5c5c;">${c.prefs}</a></p>
  <p style="color:#5c5c5c;font-size:11px;margin:12px 0 0;">&copy; {{currentYear}} SPACE8. All rights reserved.</p>
</td></tr>
</table>
</td></tr></table>
</body>
</html>`
}

/** Building line and big unit line, in the e-mail's language. */
export const venueAddressBlockHtml = (building: string, unit: string) =>
  `<p style="color:#ffffff;font-size:14px;margin:0 0 2px;">${building}</p><p style="color:#ffffff;font-size:22px;font-weight:800;margin:0 0 10px;line-height:1.3;">${unit}</p>`
