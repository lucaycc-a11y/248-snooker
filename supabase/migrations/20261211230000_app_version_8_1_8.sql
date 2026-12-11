-- released_at is one day after 8.1.7 so this one sorts first in the admin header.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.8', '2099-01-09T00:00:00Z',
  ARRAY['網站指南的管理後台部分加入 404 頁面']::text[],
  ARRAY['網站指南更新 404 頁面截圖（8 號球版本）', '網站指南封面改為綠色']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
