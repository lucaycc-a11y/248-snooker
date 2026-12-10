INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.79', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['文章專區由 /guides 改為 /blog（仍然只限管理員；舊 /guides 網址自動轉去 /blog）', '導航及頁尾只有一個 Blog 連結（管理員可見）'],
  ARRAY['舊有 Supabase 公開 blog 頁面（列表、文章頁、RSS）；後台編輯及資料庫保留']
) ON CONFLICT (version) DO NOTHING;
