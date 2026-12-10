INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.88', '2099-01-01T00:00:00Z',
  ARRAY['/404-test 計分板可以改球手名']::text[],
  ARRAY['/404-test 版面調整：大螢幕放大 iPad、時鐘同掃碼掣置中', '/404-test 改為撳 8 號波入袋先開彩蛋']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
