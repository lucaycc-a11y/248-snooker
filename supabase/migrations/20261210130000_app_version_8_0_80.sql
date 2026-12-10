INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.80', '2099-01-01T00:00:00Z',
  ARRAY['404 彩蛋測試頁 /404-test：iPad 外框內可玩嘅 Space Pilot 計分示範']::text[],
  ARRAY[]::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
