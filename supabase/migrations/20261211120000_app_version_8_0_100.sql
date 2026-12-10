INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.100', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['網上試玩計分板、計分板頁、404 彩蛋、頁尾語言切換改為只限管理員，確認後先公開']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
