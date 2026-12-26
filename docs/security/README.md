# Security hardening — December 2026

Branch `security/hardening-2026-12`. Nothing here is deployed or applied to the database yet.

## What changed

| Area | Change | Files |
|---|---|---|
| Headers | `poweredByHeader: false`; HSTS `includeSubDomains` (no preload); Permissions-Policy; COOP `same-origin-allow-popups`; CORP `same-site` (`cross-origin` for `/images`, `/logos`, `/icons`, `/wallet`, `/favicon`, `/.well-known` and image files); `X-Permitted-Cross-Domain-Policies: none` | `lib/security/headers.js`, `next.config.js` |
| CSP | `Content-Security-Policy-Report-Only` with hosts taken from the code and vendor guides. Not enforced. | `lib/security/headers.js` |
| CSP reports | `POST /api/csp-report`: 8 KB cap, 30/min per IP (DB-backed), only origin of blocked URL and path of page are logged, always 204 | `app/api/csp-report/route.ts`, `lib/security/csp-report.ts` |
| security.txt | RFC 9116 file, expires 2027-12-01 | `public/.well-known/security.txt` |
| Policy page | New "security" tab on `/legal?doc=security` (zh-HK, zh-CN, en) | `content/legal/security.*.ts` |
| Stripe webhook | Idempotency claim now writes the real columns (`id`, `type`); 500 on claim failure; failed events only downgrade `pending`; currency must be HKD; grouped orders compared against the group total; full refunds go through `refund_booking` / `refund_group`, partial refunds keep the booking | `app/api/webhooks/stripe/route.ts` |
| Door / cron secrets | Constant-time compare | `lib/security/safe-equal.ts`, `app/api/door/*`, `app/api/cron/*` |
| Admin login | DB-backed rate limits (20 per IP, 10 per email, per 15 min) in front of the per-instance lockout | `app/api/admin/login/route.ts` |
| Door QR | New signed rotating token `S8T1.…` (HMAC-SHA256, 60 s, bound to booking + user, single-use nonce). Issued by `GET /api/bookings/[id]/entry-token`; accepted by `/api/door/validate-qr`. Legacy static codes still accepted. | `lib/qr/entry-token.ts`, `app/api/bookings/[id]/entry-token/route.ts`, `app/api/door/validate-qr/route.ts` |
| Database | Migration (not applied): revoke anon grants on server-only tables, revoke authenticated on `webhook_events`, create `door_entry_token_uses` | `supabase/migrations/20261225120000_security_hardening_rls_and_entry_tokens.sql` |
| Dependencies | `npm audit fix` (no major bumps; 54 lockfile entries) | `package-lock.json` |

## Before merging

1. Confirm `info@space8.com.hk` is the right security contact. If a dedicated `security@space8.com.hk` mailbox is created, update `public/.well-known/security.txt` and `content/legal/security.*.ts`.
2. Legal review of the new security policy text (other legal tabs are marked as reviewed verbatim text).
3. Apply the migration on UAT, test admin dashboards (AI insights, coupons, campaigns, lockers) and the door flow, then production.
4. Set `QR_SECRET` (at least 32 random characters) in Vercel for UAT and production before any client shows `S8T1` tokens. Without it the endpoint returns 503 and legacy codes keep working.
5. Door controller firmware: confirm it forwards the scanned text unchanged to `/api/door/validate-qr` (the token contains `.`, `-` and `_`).

## CSP rollout

1. Deploy to UAT, then production, in Report-Only. Collect at least 7 days of `[csp-report]` log lines (Vercel logs → filter `csp-report`).
2. Expected first reports:
   - `form-action`: the KPay Alipay H5 gateway host (the action URL comes from the KPay API at runtime, so it is not guessed in code). Add the exact origin seen in reports.
   - Any Google regional domain used for Ads (`www.google.<tld>`) beyond `.com` / `.com.hk`.
3. Replace `'unsafe-inline'` in `script-src` with a per-request nonce set in `middleware.ts` (Next.js supports `nonce` via the `x-nonce` request header pattern) plus `'strict-dynamic'`. This forces dynamic rendering, so measure the performance cost first.
4. Switch the header name to `Content-Security-Policy` in `lib/security/headers.js`, keep `report-uri`/`report-to`, deploy to UAT, run the full booking (Stripe test mode, KPay UAT), login (Google, Apple, email), map, member and `/cam` checks, then production.

## DNS and e-mail (manual — no DNS was changed)

Current state (checked 2026-12-25): MX `smtp.google.com`; DMARC `p=quarantine; rua=mailto:dmarc-reports@space8.com.hk`; no CAA, no MTA-STS, no TLS-RPT record.

1. **CAA**: `space8.com.hk. CAA 0 issue "letsencrypt.org"` plus the CA Vercel uses for your certificates (check the current certificate issuer before adding) and `0 iodef "mailto:info@space8.com.hk"`. Check `kpay-proxy.space8.com.hk`'s certificate issuer as well; the record covers subdomains.
2. **TLS-RPT**: `_smtp._tls.space8.com.hk. TXT "v=TLSRPTv1; rua=mailto:tls-reports@space8.com.hk"` (create the mailbox or use an existing one).
3. **MTA-STS**: publish `https://mta-sts.space8.com.hk/.well-known/mta-sts.txt` with `mode: testing` and `mx: smtp.google.com`, then `_mta-sts.space8.com.hk. TXT "v=STSv1; id=20261225"`. Move to `mode: enforce` after 2–4 weeks of clean TLS reports.
4. **DMARC to reject** — only after:
   - `dmarc-reports@space8.com.hk` actually receives aggregate reports, and 4+ weeks of reports show all legitimate senders (Google Workspace, Resend, anything else that sends as `@space8.com.hk`) passing SPF or DKIM with alignment.
   - Resend's DKIM is on `space8.com.hk` (or `adkim`/`aspf` relaxed alignment covers its subdomain).
   - Then step `p=reject; pct=25` → `pct=100` over 2–4 weeks, and add `sp=reject` if no subdomain sends mail.
5. **SPF**: confirm it ends in `-all` (or `~all` until DMARC reject is in place) and stays under 10 DNS lookups.
6. **HSTS preload**: not enabled. A `*.space8.com.hk` wildcard certificate exists, so an unlisted HTTPS-less subdomain cannot be ruled out. Inventory all DNS records first.

## Other findings not fixed in this branch

- Supabase advisor: 56 `SECURITY DEFINER` functions executable by `anon` (many `pilot_*` RPCs take a PIN or token and are meant to be public; the rest should be reviewed one by one), 10 functions with a mutable `search_path`, `pg_net` in `public`, and leaked-password protection is off (Auth settings → enable).
- KPay webhook confirms when `payAmount` is missing; KPay renewal path has no amount check and can extend twice on a retried event; KPay status polling confirms without an amount check.
- Pilot renewal routes accept any `booking_id` for an authenticated device without checking it is that device's table.
- Two `'use client'` admin widgets import `lib/supabase/legacy` (server-only module).
- `dev2/*` admin routes use `getSession()` instead of `getUser()`, and `dev2/deploy` runs `git` in production.
- Test-price override relies on `x-forwarded-host`; also require `VERCEL_ENV !== 'production'`.
- Dependencies needing major upgrades: `resend` (6.x), `@react-email/render`, `exceljs`/`unzipper`, `vgpu`.
- Rate limiting: on Vercel `x-forwarded-for` is overwritten by the platform, so `clientIp()` is not spoofable there. Member password login runs in the browser against Supabase Auth, so only Supabase's own limits apply.
