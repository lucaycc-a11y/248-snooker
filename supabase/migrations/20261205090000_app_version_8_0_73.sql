INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.73', '2099-01-01T00:00:00Z',
  ARRAY['超級管理員專用：會員頁加入 Apple Wallet 會員卡（全底圖款式，顯示下一場及上次預訂）','超級管理員可寄 Apple Wallet 測試電郵俾自己'],
  ARRAY['Apple Wallet pass 改用新簽名程式；修正最近預訂顯示最舊紀錄'],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
