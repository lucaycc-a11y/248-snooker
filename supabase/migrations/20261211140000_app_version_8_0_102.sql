INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.102', '2099-01-01T00:00:00Z',
  ARRAY['會員 Space Pilot 的 AI 戰績分析及進步曲線加入局數（中八）']::text[],
  ARRAY[]::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
