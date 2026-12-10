INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.89', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['/404-test 時鐘置中']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
