INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.20', '2026-12-14T03:00:00Z', ARRAY[]::text[], ARRAY['預訂確認電郵的入場地圖與 Apple 銀包按鈕改為內嵌圖片，Gmail 不再需要另外允許載入圖片']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
