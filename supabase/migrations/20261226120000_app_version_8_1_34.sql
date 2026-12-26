INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.34', now(),
  ARRAY['會員頁頭像：網站上載的頭像同時在 iPad 顯示（管理員測試中）'],
  ARRAY['網站上載的頭像與 iPad 拍攝的頭像存放在同一處；刪除後還原 Google 頭像'],
  ARRAY['會員帳戶及設定頁新版預覽（超級管理員）：改回原本版面']::text[])
ON CONFLICT (version) DO NOTHING;
