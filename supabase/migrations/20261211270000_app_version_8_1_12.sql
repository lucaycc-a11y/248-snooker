-- Public release.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.12', '2026-12-11T04:10:00Z',
  ARRAY['預訂確認電郵附上會員卡圖像','在英文網站預訂的會員收到英文確認電郵']::text[],
  ARRAY['重新排版預訂確認電郵','到達指引改用地圖']::text[],
  ARRAY['預訂確認電郵的三張入口相片']::text[]
) ON CONFLICT (version) DO NOTHING;
