/**
 * The member card for the booking e-mail, as a JPEG (mail apps strip SVG).
 * Background art is pre-rendered from the card's own styles (scripts/email-card-art.py);
 * name, member ID and QR are drawn on top here.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import QRCode from 'qrcode'
import sharp from 'sharp'
import layout from '@/assets/email/member-card-layout.json'

export type EmailLocale = 'zh-HK' | 'zh-CN' | 'en'

const WIDTH = 1000
const HEIGHT = 631
const asset = (...parts: string[]) => readFile(path.join(process.cwd(), 'assets', ...parts))

export async function renderMemberCardImage(opts: { name: string; memberCode: string; locale: EmailLocale }): Promise<Buffer> {
  const { name, memberCode, locale } = opts
  const [art, regular, bold, qr] = await Promise.all([
    asset('email', `member-card-${locale}.png`),
    asset('fonts', 'NotoSansTC_400Regular.ttf'),
    asset('fonts', 'NotoSansTC_700Bold.ttf'),
    QRCode.toDataURL(memberCode, { errorCorrectionLevel: 'H', margin: 1, width: 520 }),
  ])
  const top = layout[locale]
  const png = await new ImageResponse(
    (
      <div style={{ display: 'flex', position: 'relative', width: WIDTH, height: HEIGHT, fontFamily: 'Noto' }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/png;base64,${art.toString('base64')}`} width={WIDTH} height={HEIGHT} />
        <div
          style={{
            display: 'block', position: 'absolute', left: 64, top: top.name, width: 530, overflow: 'hidden',
            whiteSpace: 'nowrap', textOverflow: 'ellipsis', textTransform: 'uppercase',
            fontSize: locale === 'en' ? 48 : 60, lineHeight: 1.25, color: 'rgba(235,228,255,0.92)',
          }}
        >
          {name}
        </div>
        <div style={{ display: 'flex', position: 'absolute', left: 64, top: top.code, fontSize: 31, fontWeight: 700, color: '#fff' }}>
          {memberCode}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={qr} width={266} height={266} style={{ position: 'absolute', right: 81, bottom: 81 }} />
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: 'Noto', data: regular, weight: 400, style: 'normal' },
        { name: 'Noto', data: bold, weight: 700, style: 'normal' },
      ],
    },
  ).arrayBuffer()
  // Rounded corners sit on the e-mail's card colour; JPEG keeps the attachment small.
  return sharp(Buffer.from(png)).flatten({ background: '#0a0a0a' }).jpeg({ quality: 90 }).toBuffer()
}
