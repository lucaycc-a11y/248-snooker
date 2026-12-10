INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.81', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['/404-test 先顯示 404 頁面，撳大字「404」先打開計分彩蛋（附開場動畫）']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
