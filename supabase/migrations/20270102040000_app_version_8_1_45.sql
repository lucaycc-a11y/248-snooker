INSERT INTO public.app_versions (version,released_at,adds,changes,removes)
VALUES ('8.1.45',now(),ARRAY['後台登入頁及側欄加入 SPACE8 版權聲明'],
ARRAY['官網及系統電郵頁尾統一版權字句，按香港時間更新年份'],
ARRAY[]::text[]) ON CONFLICT (version) DO NOTHING;
