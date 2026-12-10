INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.91', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['試玩版 iPad 背景改回之前嘅柔和漸變']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
