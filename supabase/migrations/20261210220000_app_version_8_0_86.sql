INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.86', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['/404-test 8 號波提示文字改為「撳下黑 8，有驚喜」']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
