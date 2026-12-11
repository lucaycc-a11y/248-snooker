-- Test version (admin only).
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.15', '2099-01-13T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['修正 Apple 銀包卡未顯示預訂紀錄']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
