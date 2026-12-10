INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.81', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['簡體中文及英文首頁「如何前往」內容改為跟繁體中文一致（A2 出口、約 500 米、巴士或小巴、泊車建議）', '場地頁前往備註三個語言統一為 A2 出口約 500 米及新科技廣場停車場', '簡體中文「地鐵站、停車位」改為「港鐵站、泊車位」', '英文版商場名稱改為 Plaza Hollywood', '簡體中文「台球」統一為「桌球」', '補回繁體中文缺少的 533 項文字，並修正繁體中文內混入的簡體字'],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
