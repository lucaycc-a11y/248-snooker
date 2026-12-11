-- released_at is one day after 8.1.4 so this one sorts first in the admin header.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.5', '2099-01-06T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['Space Pilot 使用指南的網站畫面改用 iPhone 外框']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
