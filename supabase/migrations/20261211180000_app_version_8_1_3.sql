-- released_at is one day after 8.1.2 so this one sorts first in the admin header.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.3', '2099-01-04T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['語言切換（頂部、手機選單、頁尾、會員頁）改為只限管理員']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
