-- Release the existing per-member RPCs. Keep authentication and ownership checks.
UPDATE public.config
SET value = jsonb_set(value, '{admin_only}', 'false'::jsonb)
WHERE key = 'pilot_beta' AND value->>'admin_only' = 'true';

INSERT INTO public.app_versions (version,released_at,adds,changes,removes)
VALUES ('8.1.41',now(),
ARRAY['所有會員可使用 Space Pilot 戰績、相片、頭像及篩選功能','公開網誌、Space Pilot 使用指南及新版 404 頁面'],
ARRAY['訪客可按 404 頁面的 8 號球試玩計分板'],
ARRAY['移除會員戰績的管理員測試限制及 Beta 標籤']) ON CONFLICT (version) DO NOTHING;
