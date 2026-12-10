INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.101', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['iPad／平板上的試玩計分板改為全螢幕顯示，不再有 iPad 外框']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
