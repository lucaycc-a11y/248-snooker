INSERT INTO public.app_versions (version,released_at,adds,changes,removes)
VALUES ('8.1.42',now(),ARRAY[]::text[],
ARRAY['修正單層無效網址的 HTTP 狀態，直接顯示互動 404 頁面'],
ARRAY['移除錯誤網址回傳首頁成功狀態的情況']) ON CONFLICT (version) DO NOTHING;
