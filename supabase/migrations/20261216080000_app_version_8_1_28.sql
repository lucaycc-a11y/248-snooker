INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.28', now(), ARRAY[]::text[], ARRAY['Space Pilot 指南改用新 iPhone 外框，螢幕邊緣貼合，無白邊']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
