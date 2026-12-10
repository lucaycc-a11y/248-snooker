INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.81', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['簡體中文「如何前往」用字改為香港慣用名稱（港鐵、荷李活廣場、泊車券）', '英文版商場名稱改為 Plaza Hollywood'],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
