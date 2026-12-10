INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.96', '2099-01-01T00:00:00Z',
  ARRAY['正式 404 頁加入 8 號波彩蛋計分板']::text[],
  ARRAY[]::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
