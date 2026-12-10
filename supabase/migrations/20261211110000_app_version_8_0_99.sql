INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.99', '2099-01-01T00:00:00Z',
  ARRAY['頁尾加語言切換（繁中／简中／English）']::text[],
  ARRAY[]::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
