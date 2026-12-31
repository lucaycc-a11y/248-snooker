INSERT INTO public.app_versions (version,released_at,adds,changes,removes)
VALUES ('8.1.43',now(),
ARRAY['新增中八玩法、單人練習及計分常見問題，連結至相應教學及預約頁'],
ARRAY['更新繁中、簡中及英文搜尋標題、摘要及桌球指南，支援以 8 pool、8ball 搜尋'],
ARRAY['修正收費答案內已失效的連結']) ON CONFLICT (version) DO NOTHING;
