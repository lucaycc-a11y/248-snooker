INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.82', '2099-01-01T00:00:00Z',
  ARRAY['/404-test 彩蛋：翻頁時鐘、玩家頭像、勝方彩紙、SPACE PILOT 標題']::text[],
  ARRAY['/404-test 彩蛋畫面重新設計，更貼近 iPad app']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
