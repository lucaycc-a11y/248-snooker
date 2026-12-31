INSERT INTO public.app_versions (version,released_at,adds,changes,removes)
VALUES ('8.1.40',now(),
ARRAY['登入驗證碼可在任何一格自動填寫，支援的瀏覽器可經同意讀取短訊驗證碼'],
ARRAY['登入每組驗證碼可試十次，連續發送十次或試錯十次後暫停發送三分鐘','驗證碼下方可直接返回修改電話或電郵'],
ARRAY['移除將無效或已過期的提示一律當作試錯次數過多的處理']) ON CONFLICT (version) DO NOTHING;
