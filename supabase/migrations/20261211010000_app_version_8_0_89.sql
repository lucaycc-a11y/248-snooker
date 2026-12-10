INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.89', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['首頁 hero 標題「Your space. Your home.」改為單行顯示']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
