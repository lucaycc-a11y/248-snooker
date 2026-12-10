INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.83', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['/404-test 彩蛋改用主頁介紹嗰個真 iPad 外框']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
