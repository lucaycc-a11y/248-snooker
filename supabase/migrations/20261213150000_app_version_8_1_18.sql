INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.18', '2099-01-16T00:00:00Z', ARRAY[]::text[], ARRAY['「敬請期待」統一改為「即將推出」']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
