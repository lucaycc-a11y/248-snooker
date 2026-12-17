INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.31', now(), ARRAY[]::text[], ARRAY['修正分享頁下載：相片及短片經 space8.com.hk 直接下載，不再跳轉至儲存網址']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
