-- Public release.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.10', '2026-12-11T03:45:00Z',
  ARRAY[]::text[],
  ARRAY['所有會員的預訂確認頁及確認電郵改用會員卡顯示入場 QR Code']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
