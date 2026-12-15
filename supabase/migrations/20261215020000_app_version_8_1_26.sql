INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.26', now(), ARRAY[]::text[], ARRAY['加強門鎖 API 保安：後台唔再將裝置 key 放入瀏覽器；未設定 key 時一律拒絕', '修正條款頁面粗體顯示做 ** 符號', '更新有已知漏洞嘅套件']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
