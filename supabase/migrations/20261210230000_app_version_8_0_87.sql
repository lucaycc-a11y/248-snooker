INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.87', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['/404-test 8 號波提示文字改為「迷路？打返局先」']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
