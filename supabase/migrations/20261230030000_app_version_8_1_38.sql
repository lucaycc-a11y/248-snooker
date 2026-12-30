INSERT INTO public.app_versions (version,released_at,adds,changes,removes)
VALUES ('8.1.38',now(),ARRAY['預約詳情視窗、測試預約顯示開關、會員姓名搜尋'],
ARRAY['精簡雙房時間表，顯示正式預約數目及時段狀態'],
ARRAY['移除預約編輯頁的獨立捲動框架']) ON CONFLICT (version) DO NOTHING;
