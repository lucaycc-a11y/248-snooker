INSERT INTO public.app_versions (version,released_at,adds,changes,removes)
VALUES ('8.1.39',now(),ARRAY['新增預約可按姓名、電話、電郵、部分會員碼或預約編號搜尋會員'],
ARRAY['優先顯示完全符合的會員，新增預約前須選擇並核對帳戶'],
ARRAY['移除僅列出已有預約會員的下拉選單','移除共用的「按情況搜尋操作」區塊']) ON CONFLICT (version) DO NOTHING;
