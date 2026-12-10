-- released_at is one day after the other test rows so this one sorts first in the admin header.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.0', '2099-01-02T00:00:00Z',
  ARRAY['網上試玩計分板、網上桌球計分板頁、404 彩蛋、頁尾語言切換（只限管理員）', '會員 Space Pilot 進步曲線及 AI 分析加入局數（中八）']::text[],
  ARRAY['iPad／平板上的試玩計分板改為全螢幕、無外框']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
