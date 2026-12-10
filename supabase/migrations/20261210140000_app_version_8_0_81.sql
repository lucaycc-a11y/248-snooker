INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.81', '2099-01-01T00:00:00Z',
  ARRAY['404 彩蛋測試頁 /404-test：先顯示 404，撳大字「404」播動畫並打開 iPad 外框內嘅 Space Pilot 計分示範']::text[],
  ARRAY[]::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
