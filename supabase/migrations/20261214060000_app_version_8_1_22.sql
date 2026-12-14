INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.22', '2099-01-19T00:00:00Z', ARRAY['Google 搜尋：網站名稱、導覽連結（Sitelinks 提示）及多語言 SEO 資料']::text[], ARRAY['修正分享圖片路徑']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
