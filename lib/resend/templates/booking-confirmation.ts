/**
 * QR block, substituted into {{qrImageHtml}}. The image is an inline PNG attachment
 * referenced by cid: — Gmail strips data: URIs and inline SVG. The white table uses a
 * bgcolor attribute (not CSS only) so dark-mode clients don't invert the code.
 */
export const bookingConfirmationQrImageHtml = (cid: string) => `<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="margin:0 auto;background-color:#ffffff;border-radius:16px;">
                  <tr>
                    <td bgcolor="#ffffff" style="padding:12px;background-color:#ffffff;border-radius:16px;">
                      <img src="cid:${cid}" alt="你的專屬會員QR code" width="240" height="240" style="display:block;width:240px;height:240px;border:0;outline:none;text-decoration:none;" />
                    </td>
                  </tr>
                </table>
                <p style="color:#a3a3a3;font-size:13px;margin:12px 0 0;line-height:1.5;">
                  到場時掃描此 QR Code 即可開門入場<br/>
                  Scan this QR code at the door for entry
                </p>`

/** Heading text above the QR block in the template. */
export const BOOKING_QR_HEADING = '你的專屬會員QR code'
export const BOOKING_MEMBER_CARD_HEADING = '你的專屬會員卡 Your Membership Card'

const escapeHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Markers around the QR tile so a failed-attachment retry can drop it cleanly. */
export const MEMBER_CARD_QR_TILE_RE = /<!--qr-tile-->[\s\S]*?<!--\/qr-tile-->/g

/**
 * Membership-card block, substituted into {{qrImageHtml}} for admins only (while the
 * new design is being tested). Same QR PNG (cid:) as the plain block. Table layout with
 * a solid bgcolor fallback because many clients ignore CSS gradients.
 */
export const bookingConfirmationMemberCardHtml = (opts: { name: string; memberCode: string; cid: string }) => `<table role="presentation" align="center" width="340" cellpadding="0" cellspacing="0" border="0" bgcolor="#2f2466" style="margin:0 auto;width:340px;max-width:100%;border-radius:18px;background-color:#2f2466;background-image:linear-gradient(135deg,#4c2f8f 0%,#2a1f55 60%,#14401f 130%);">
                  <tr>
                    <td style="padding:18px 18px 16px;text-align:left;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr><td colspan="2" style="color:#ffffff;font-size:12px;font-weight:700;letter-spacing:3px;padding-bottom:22px;">SPACE8</td></tr>
                        <tr>
                          <td valign="bottom" align="left">
                            <div style="color:#ffffff;font-size:20px;font-weight:700;line-height:1.2;">${escapeHtml(opts.name)}</div>
                            <div style="color:#ffffff;font-size:17px;font-weight:700;margin-top:6px;">優越會員</div>
                            <div style="color:#c4b5fd;font-size:10px;letter-spacing:2px;margin-top:2px;">PREMIER</div>
                            <div style="color:#c4b5fd;font-size:9px;margin-top:14px;">會員編號 Member ID</div>
                            <div style="color:#ffffff;font-size:12px;font-family:monospace;letter-spacing:1px;margin-top:2px;">${escapeHtml(opts.memberCode)}</div>
                          </td>
                          <td valign="bottom" align="right" width="108">
                            <!--qr-tile-->
                            <table role="presentation" align="right" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background-color:#ffffff;border-radius:10px;">
                              <tr><td bgcolor="#ffffff" style="padding:6px;background-color:#ffffff;border-radius:10px;">
                                <img src="cid:${opts.cid}" alt="Member QR" width="92" height="92" style="display:block;width:92px;height:92px;border:0;" />
                              </td></tr>
                            </table>
                            <!--/qr-tile-->
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
                <p style="color:#a3a3a3;font-size:13px;margin:12px 0 0;line-height:1.5;">
                  到場時出示此會員卡或掃描 QR Code 即可開門入場<br/>
                  Show this membership card or scan the QR code at the door for entry
                </p>`

/** Official "Add to Apple Wallet" badge (Apple's HK artwork). Opens the pass route, which asks the member to sign in first. */
export const bookingConfirmationWalletButtonHtml = (passUrl: string, badgeUrl: string) => `<div style="text-align:center;margin-top:16px;">
                  <a href="${passUrl}" style="display:inline-block;">
                    <img src="${badgeUrl}" alt="加至 Apple銀包 Add to Apple Wallet" height="44" style="display:block;height:44px;width:auto;border:0;" />
                  </a>
                </div>`

/** Shown instead of the QR when generation/attachment fails — never a broken <img>. */
export const bookingConfirmationQrUnavailableHtml = `<p style="color:#a3a3a3;font-size:13px;margin:0;line-height:1.5;">
                  QR Code 暫時無法於電郵顯示，請前往會員頁查看<br/>
                  QR code unavailable in this email — please view it in your member page
                </p>`

/** v8.0.2 (admin-only while test): address split into building + big unit line. */
export const venueAddressBlockNewHtml = (buildingZh: string, unitZh: string, addressEn: string) => `<p style="color:#ffffff;font-size:14px;margin:0 2px 2px 0;">
                  ${buildingZh}
                </p>
                <p style="color:#ffffff;font-size:22px;font-weight:800;margin:0 0 6px;line-height:1.3;">
                  ${unitZh}
                </p>
                <p style="color:#a3a3a3;font-size:12px;margin:0 0 10px;">
                  ${addressEn}
                </p>`

/** Arrival guide photos (three step photos), shown after booking. */
export const arrivalPhotosHtmlNew = `              <!-- Arrival guide photos (after booking only) -->
              <div style="text-align:center;margin-bottom:20px;">
                <p style="color:#a3a3a3;font-size:12px;margin:0 0 10px;">到達指引 How to find us</p>
                <img src="https://space8.com.hk/images/venue-entrance/main-entrance.jpg" alt="1. 大廈正門 Main Entrance" width="360" style="display:block;width:100%;max-width:360px;height:auto;border-radius:12px;margin:0 auto 6px;border:0;" />
                <p style="color:#ffffff;font-size:13px;font-weight:700;margin:0 0 2px;">1. 大廈正門 Main Entrance</p>
                <p style="color:#a3a3a3;font-size:12px;line-height:1.5;margin:0 0 16px;">從大有街 32 號入口進入。<br/>Enter from 32 Tai Yau Street.</p>
                <img src="https://space8.com.hk/images/venue-entrance/side-entrance.jpg" alt="2. 側門入口 Side Entrance" width="360" style="display:block;width:100%;max-width:360px;height:auto;border-radius:12px;margin:0 auto 6px;border:0;" />
                <p style="color:#ffffff;font-size:13px;font-weight:700;margin:0 0 2px;">2. 側門入口 Side Entrance</p>
                <p style="color:#a3a3a3;font-size:12px;line-height:1.5;margin:0 0 16px;">如有需要，可由側面入口進入。<br/>Use the side entrance if needed.</p>
                <img src="https://space8.com.hk/images/venue-entrance/space8-door.jpg" alt="3. SPACE8 門口 SPACE8 Entrance" width="360" style="display:block;width:100%;max-width:360px;height:auto;border-radius:12px;margin:0 auto 6px;border:0;" />
                <p style="color:#ffffff;font-size:13px;font-weight:700;margin:0 0 2px;">3. SPACE8 門口 SPACE8 Entrance</p>
                <p style="color:#a3a3a3;font-size:12px;line-height:1.5;margin:0 0 0px;">3 樓 05 室，用會員 QR Code 開門。<br/>Unit 05, 3/F. Scan your member QR code to open the door.</p>
              </div>`

export const bookingConfirmationTemplate = `<!DOCTYPE html>
<html lang="zh-HK">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Booking Confirmed</title>
</head>
<body style="margin:0;padding:0;background-color:#000000;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','PingFang HK','Noto Sans TC',sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#000000;">
    <tr>
      <td style="padding:48px 24px;">
        <table role="presentation" width="100%" style="max-width:480px;margin:0 auto;" cellpadding="0" cellspacing="0">
          <!-- Logo -->
          <tr>
            <td style="text-align:center;padding-bottom:32px;">
              <img src="https://space8.com.hk/logos/space8-logo-email.png" alt="SPACE8" width="160" height="auto" style="display:inline-block;max-width:160px;height:auto;" />
            </td>
          </tr>

          <!-- Main Card -->
          <tr>
            <td style="background-color:#0a0a0a;border-radius:24px;padding:40px 32px;">
              <!-- Title & Reference -->
              <h1 style="color:#ffffff;font-size:22px;font-weight:600;margin:0 0 4px;text-align:center;">
                預約已確認 Booking Confirmed
              </h1>
              <p style="color:#a3a3a3;font-size:14px;text-align:center;margin:0 0 32px;font-family:monospace;letter-spacing:1px;">
                預約編號 Reference：{{humanCode}}
              </p>

              <!-- QR Code -->
              <div style="margin-bottom:32px;text-align:center;">
                <h2 style="color:#22c55e;font-size:16px;font-weight:600;margin:0 0 12px;">
                  你的專屬會員QR code
                </h2>
                {{qrImageHtml}}
                <div style="text-align:center;margin-top:16px;">
                  <a href="{{memberEntryUrl}}" style="display:inline-block;color:#22c55e;font-size:13px;font-weight:600;text-decoration:none;padding:8px 16px;border:1px solid #22c55e;border-radius:10px;">
                    前往會員頁查看 View in Member Page
                  </a>
                </div>
                {{walletButtonHtml}}
              </div>

              <!-- Room & Time -->
              <div style="border-top:1px solid #262626;border-bottom:1px solid #262626;padding:20px 0;margin-bottom:20px;">
                <p style="color:#ffffff;font-size:18px;font-weight:600;margin:0 0 4px;">
                  {{venueDisplayName}}
                </p>
                <p style="color:#ffffff;font-size:16px;margin:12px 0 4px;">
                  {{bookingDate}} · {{startTime}}–{{endTime}}
                </p>
                <p style="color:#a3a3a3;font-size:14px;margin:0;">
                  時長 Duration：{{durationHours}} 小時
                </p>
              </div>

              <!-- Customer Info -->
              <div style="margin-bottom:20px;">
                <p style="color:#ffffff;font-size:15px;margin:0 0 4px;">
                  {{customerName}}
                </p>
                <p style="color:#a3a3a3;font-size:13px;margin:0;">
                  {{customerEmail}}
                </p>
              </div>

              <!-- Price -->
              <div style="border-top:1px solid #262626;padding-top:12px;margin-bottom:8px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="color:#a3a3a3;font-size:14px;padding:4px 0;">小計 Subtotal</td>
                    <td style="color:#ffffff;font-size:15px;text-align:right;">HK\x24\x7B\x7BtotalPrice\x7D\x7D</td>
                  </tr>
                  <tr>
                    <td style="color:#a3a3a3;font-size:14px;padding:4px 0;">賺取積分 Points Earned</td>
                    <td style="color:#22c55e;font-size:15px;text-align:right;">+{{pointsEarned}} pts</td>
                  </tr>
                  <tr>
                    <td style="padding:4px 0;"><span style="color:#a3a3a3;font-size:14px;font-weight:600;">總計 Total</span></td>
                    <td style="color:#22c55e;font-size:20px;font-weight:700;text-align:right;">HK\x24\x7B\x7BtotalPrice\x7D\x7D</td>
                  </tr>
                </table>
              </div>

              <!-- Payment Method -->
              <div style="margin:0 0 20px;">
                {{paymentMethodIconHtml}}<span style="color:#525252;font-size:13px;vertical-align:middle;">付款方式 Payment：{{paymentMethod}}</span>
              </div>

              <!-- Booking Detail Link -->
              <div style="text-align:center;margin-bottom:24px;">
                <a href="{{bookingDetailUrl}}" style="display:inline-block;background-color:#22c55e;color:#000000;font-size:14px;font-weight:600;text-decoration:none;padding:14px 32px;border-radius:12px;">
                  查看預約詳情 View Booking Details
                </a>
              </div>

              <!-- Member Access Link -->
              <div style="text-align:center;margin-bottom:24px;">
                <a href="{{memberEntryUrl}}" style="display:inline-block;background-color:transparent;color:#22c55e;border:1px solid #22c55e;font-size:14px;font-weight:600;text-decoration:none;padding:13px 32px;border-radius:12px;">
                  會員入場 Member Access
                </a>
              </div>

              <!-- Venue Address -->
              <div style="background-color:rgba(255,255,255,0.04);border-radius:12px;padding:16px;margin-bottom:20px;">
                <p style="color:#a3a3a3;font-size:12px;margin:0 0 6px;">
                  場地地址 Venue Address
                </p>
                {{venueAddressBlockHtml}}
                <a href="{{googleMapsUrl}}" style="color:#22c55e;font-size:13px;text-decoration:none;">
                  在 Google Maps 打開 Open in Google Maps →
                </a>
              </div>

              {{arrivalPhotosHtml}}

              <!-- WhatsApp Support -->
              <div style="background-color:rgba(37,211,102,0.08);border:1px solid rgba(37,211,102,0.2);border-radius:12px;padding:16px;margin-bottom:20px;text-align:center;">
                <p style="color:#a3a3a3;font-size:12px;margin:0 0 8px;">
                  需要協助？ Need help?
                </p>
                <a href="https://wa.me/{{whatsappNumber}}" style="color:#25d366;font-size:14px;font-weight:600;text-decoration:none;">
                  WhatsApp 聯絡我們 Contact Us
                </a>
              </div>
            </td>
          </tr>

          <!-- Legal Footer -->
          <tr>
            <td style="padding-top:24px;text-align:center;">
              <p style="color:#525252;font-size:11px;line-height:1.6;margin:0;">
                此電郵為交易確認及收據，請妥善保存。<br/>
                This email serves as transaction confirmation and receipt. Please keep it for your records.<br/>
                <a href="https://space8.com.hk/legal?doc=refund_policy" style="color:#22c55e;text-decoration:none;">退款條款 Refund Policy</a>
              </p>
              <p style="color:#525252;font-size:11px;line-height:1.6;margin:12px 0 0;">
                如不希望收到預約提醒通知，可於<a href="https://space8.com.hk/member" style="color:#22c55e;text-decoration:none;">會員設定</a>管理通知偏好。<br/>
                To manage notification preferences, visit <a href="https://space8.com.hk/member" style="color:#22c55e;text-decoration:none;">Member Settings</a>.
              </p>
              <p style="color:#525252;font-size:12px;margin:16px 0 0;">
                &copy; {{currentYear}} SPACE8 · Hong Kong
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
