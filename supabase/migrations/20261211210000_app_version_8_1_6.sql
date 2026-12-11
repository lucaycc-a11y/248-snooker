-- released_at is one day after 8.1.5 so this one sorts first in the admin header.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.6', '2099-01-07T00:00:00Z',
  ARRAY['SPACE8 網站指南 PDF（docs/website-guide），每次更新一併更新']::text[],
  ARRAY['修正設定密碼及更改電話頁面顯示錯誤', '修正會員積分及收件匣中文日期的月份與日子對調']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
