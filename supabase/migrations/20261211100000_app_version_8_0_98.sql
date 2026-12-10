INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.98', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['試玩版回復之前嘅平面磨砂卡']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
