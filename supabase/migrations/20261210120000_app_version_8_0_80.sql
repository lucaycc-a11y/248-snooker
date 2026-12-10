INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.80', '2099-01-01T00:00:00Z',
  ARRAY[]::text[],
  ARRAY['英文及簡體中文版付款方式名稱（信用卡、轉數快、AlipayHK 等）改為跟語言顯示', '會員中心預約記錄及錢包月份日期格式跟語言顯示'],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
