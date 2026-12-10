INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.97', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['試玩版中文改用書面語', '待機畫面按鈕改為「開始」']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
