INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.29', '2099-01-20T00:00:00Z', ARRAY['Space Pilot：按日期或關鍵字搜尋對戰紀錄及相片；相片自動連結到同一場賽事，顯示勝負並可跳轉（內測）']::text[], ARRAY[]::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
