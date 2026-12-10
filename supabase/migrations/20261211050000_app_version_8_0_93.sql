INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.93', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['試玩版時鐘數字移落啲，喺卡中間']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
