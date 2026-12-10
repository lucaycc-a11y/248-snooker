INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.76', '2099-01-01T00:00:00Z',
  ARRAY['桌球指南（管理員預覽）：新增 /guides 指南列表（搜尋、主題篩選、分組、推薦）及 36 篇文章頁，含互動圖、相關文章、CTA、結構化資料（Article、FAQ、Breadcrumb、ItemList）及 sitemap 支援；語言用網站 next-intl 切換'],
  ARRAY['導覽列同頁尾新增「指南」連結（管理員可見）'],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
