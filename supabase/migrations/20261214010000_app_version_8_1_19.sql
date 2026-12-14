INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.19', '2099-01-17T00:00:00Z', ARRAY[]::text[], ARRAY['語言選單改用 Liquid Glass 毛玻璃背景']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
