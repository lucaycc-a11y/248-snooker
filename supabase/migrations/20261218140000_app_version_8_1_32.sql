INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.32', now(), ARRAY[]::text[], ARRAY['分享頁（QR 相片／短片下載頁）改為與會員頁相同的外觀，頁面文字改為書面語']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
