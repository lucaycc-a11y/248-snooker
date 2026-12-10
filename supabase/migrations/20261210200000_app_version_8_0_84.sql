INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.84', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['/404-test 改為撳 8 號波入袋先開彩蛋']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
