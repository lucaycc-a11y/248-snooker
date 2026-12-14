INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.23', now(), ARRAY[]::text[], ARRAY['修正 Space Pilot 指南內 iPhone 外框邊緣出現白色鋸齒']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
