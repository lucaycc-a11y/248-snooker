INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.78', '2026-12-10T01:00:00Z',
  ARRAY[]::text[],
  ARRAY['SEO 測試更新：hreflang 及 sitemap 包含已開放嘅英文同簡體中文'],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
