INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.33', now(),
  ARRAY['主頁 Space Pilot：手機及平板改為 2D 浮起動畫（管理員測試中）', '會員頁頭像：上載後即時更新會員頭像，刪除後還原 Google 頭像（管理員測試中，資料庫函數未啟用）', '會員帳戶及設定頁新版預覽（只限超級管理員）', '網站可按裝置語言自動開啟對應語言版本'],
  ARRAY['場地頁頂部：改為一次性相片環繞入場，不再固定捲動', '關於頁及 Space Pilot 介紹頁：手機及平板恢復原本動畫', '語言切換掣開放給所有訪客', '中文導覽「會員」改為「會員計劃」', '搜尋引擎可收錄多語言公開頁面'],
  ARRAY['手機版關於頁相片格及 Space Pilot 靜態介紹（改回原本動畫）']::text[])
ON CONFLICT (version) DO NOTHING;
