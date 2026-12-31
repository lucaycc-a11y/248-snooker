-- Security hardening (2026-12-25). NOT YET APPLIED — review, then apply to UAT
-- first. Verified against the live database before writing (pg_policies +
-- has_table_privilege), not just the migration history.
--
-- 1. Tables that still carry the default anon/authenticated GRANTs. RLS is
--    on and no policy matches anon, so rows are hidden today; revoking the
--    grants means a future permissive policy cannot expose them by accident.
--    anon never needs these tables.
REVOKE ALL ON TABLE
  public.webhook_events,
  public.auth_identities,
  public.coupon_templates,
  public.user_coupons,
  public.campaigns,
  public.campaign_claims,
  public.referrals,
  public.cancellation_log,
  public.lockers,
  public.locker_bookings,
  public.ai_daily_insights
FROM anon;

-- webhook_events is touched only by the service role (webhooks, admin API).
-- The other tables keep `authenticated`: admin widgets read them with the
-- admin's own session through is_active_admin() policies
-- (e.g. components/admin/widgets/AIInsightsWidget.tsx).
REVOKE ALL ON TABLE public.webhook_events FROM authenticated;

-- 2. Single-use nonces for rotating door entry tokens (lib/qr/entry-token.ts).
CREATE TABLE IF NOT EXISTS public.door_entry_token_uses (
  nonce       text PRIMARY KEY,
  booking_id  uuid NOT NULL,
  device_id   text,
  used_at     timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL
);
ALTER TABLE public.door_entry_token_uses ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.door_entry_token_uses FROM anon, authenticated;
CREATE INDEX IF NOT EXISTS door_entry_token_uses_expires_idx ON public.door_entry_token_uses (expires_at);

-- Rows are only needed until the token would have expired anyway.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.schedule(
      'door_entry_token_uses_prune',
      '17 * * * *',
      $cron$DELETE FROM public.door_entry_token_uses WHERE expires_at < now() - interval '1 day'$cron$
    );
  END IF;
END $$;
