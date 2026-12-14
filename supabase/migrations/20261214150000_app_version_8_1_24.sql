INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.24', '2099-01-20T00:00:00Z', ARRAY['設計細節優化（管理員測試）：鍵盤焦點框、整頁不橫向捲動、代碼斜線零、引號懸掛、列印版面']::text[], ARRAY['按鈕箭嘴同 Space Pilot 介紹編號 01 02 03 隱藏（管理員測試）']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
