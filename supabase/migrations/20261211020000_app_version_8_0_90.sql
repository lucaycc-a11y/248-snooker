INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.90', '2099-01-01T00:00:00Z',
  ARRAY['/spacepilot 加入網上試玩計分板（註明並非正式版本）', '試玩版支援全螢幕，手機可打橫玩', '試玩版可以改球手名', 'iPad 加入 liquid glass 效果']::text[],
  ARRAY['/404-test 改為撳 8 號波入袋先開彩蛋', 'iPad 版面調整同時鐘置中', '/spacepilot 加入試玩相關 SEO']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
