-- released_at is one day after 8.1.8 so this one sorts first in the admin header.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.9', '2099-01-10T00:00:00Z',
  ARRAY['管理員付款頁可選擇測試方式：不佔時段（付費或免費）或維修測試（網站顯示已預訂）']::text[],
  ARRAY['管理員測試訂單一律標記為測試，不計入營收', '管理後台日曆顯示佔用時段的維修測試']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
