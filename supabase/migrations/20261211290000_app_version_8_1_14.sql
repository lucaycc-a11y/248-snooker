-- Public release.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.14', '2026-12-11T04:25:00Z',
  ARRAY[]::text[],
  ARRAY['Space Infinity、Space Eternity 及 Space Pilot 名稱統一使用 Good Times 字體']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
