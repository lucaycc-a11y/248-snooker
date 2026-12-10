INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.99', now(),
  ARRAY['英文及簡體中文版場地地圖（頁尾及會員頁）']::text[],
  ARRAY[]::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
