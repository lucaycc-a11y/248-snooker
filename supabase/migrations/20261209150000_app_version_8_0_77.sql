INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.77', '2026-12-09T15:00:00Z',
  ARRAY['全站支援英文及簡體中文：主頁、關於、場地、會員、預約、付款、會員專區、錯誤頁、維護頁及分享頁全部翻譯，語言切換開放給所有訪客'],
  ARRAY['會員專區及付款頁面改用 next-intl 及 NEXT_LOCALE cookie 決定語言；404 頁面跟隨網址語言'],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
