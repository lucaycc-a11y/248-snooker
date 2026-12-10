-- released_at is one day after 8.1.0 so this one sorts first in the admin header.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.2', '2099-01-03T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['英文及簡體版付款、登入後保持原有語言', '會員 AI 戰績分析跟隨頁面語言，並修正 AI 沒有回覆而改用備用文字', '電腦版球室比較相片填滿版面', '管理員限定期間，計分板頁的標題及描述亦不向訪客顯示']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
