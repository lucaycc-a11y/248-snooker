INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.88', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['主頁標題輪播詞：句子闊度跟住而家顯示嘅詞，「A space for … 。」唔再有大段空白']::text[],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
