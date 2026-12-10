INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.85', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['/404-test 嘅 8 號波改用關於我們頁嗰個波']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
