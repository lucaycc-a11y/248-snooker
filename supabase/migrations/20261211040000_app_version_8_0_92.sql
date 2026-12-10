INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.92', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['試玩版待機畫面貼近場內 iPad（版面置中、玻璃效果）']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
