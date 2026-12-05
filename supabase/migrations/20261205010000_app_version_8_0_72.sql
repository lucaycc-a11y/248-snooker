INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.72', now(),
  ARRAY[]::text[],
  ARRAY['加快會員頁載入：伺服器改喺悉尼運行，貼近資料庫'],
  ARRAY['移除會員頁每次載入嘅成功紀錄同冇用到嘅未讀通知查詢']
) ON CONFLICT (version) DO NOTHING;
