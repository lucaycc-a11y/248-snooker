INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.94', '2099-01-01T00:00:00Z',
  ARRAY['會員 Space Pilot「對戰紀錄」按日期分隔']::text[],
  ARRAY['對戰紀錄一律按開始時間新→舊排列']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
