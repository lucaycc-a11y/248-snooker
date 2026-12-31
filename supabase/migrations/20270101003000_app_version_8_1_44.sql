INSERT INTO public.app_versions (version,released_at,adds,changes,removes)
VALUES ('8.1.44',now(),ARRAY[]::text[],
ARRAY['Space Pilot 介紹頁只在捲動至對應步驟時顯示該段字幕'],
ARRAY['修正手機版首屏字幕重疊於 iPad 畫面的問題']) ON CONFLICT (version) DO NOTHING;
