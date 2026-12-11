-- Test version (admin only).
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.13', '2099-01-12T00:00:00Z',
  ARRAY['會員卡下方加入「加至 Apple 銀包」（Beta，僅限管理員）：確認電郵、確認頁及會員頁']::text[],
  ARRAY[]::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
