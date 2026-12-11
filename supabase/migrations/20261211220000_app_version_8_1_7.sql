-- released_at is one day after 8.1.6 so this one sorts first in the admin header.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.7', '2099-01-08T00:00:00Z',
  ARRAY['網站指南列出每頁各部分的名稱，並新增術語表']::text[],
  ARRAY['修正場地地圖底部的白線', 'Space Pilot 使用指南頁首改為漸變過渡']::text[],
  ARRAY['網站指南移除 Value 頁']::text[]
) ON CONFLICT (version) DO NOTHING;
