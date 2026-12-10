INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.91', '2099-01-01T00:00:00Z',
  ARRAY['新增網上桌球計分板頁 /spacepilot/scoreboard（SEO、使用方法、常見問題）']::text[],
  ARRAY['試玩版 iPad liquid glass 效果改良', '/spacepilot「場內版本功能更多」改版']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
