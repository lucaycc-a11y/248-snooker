INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.30', now(), ARRAY[]::text[], ARRAY['分享頁改為 SPACE8 品牌風格（黑底、綠色重點）；下載相片及短片改為直接下載，不再跳轉頁面']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
