INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.95', '2099-01-01T00:00:00Z',
  ARRAY['網上計分板頁加中八規則、使用場合、更多常見問題、分享圖', '頁尾加網上計分板連結']::text[],
  ARRAY['404 頁嘅 iPad 手機上打直顯示']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
