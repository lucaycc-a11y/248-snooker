INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.21', '2099-01-18T00:00:00Z', ARRAY[]::text[], ARRAY['修正 Apple 銀包卡在有預訂時無法加入（伺服器錯誤）']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
