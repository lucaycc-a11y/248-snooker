-- released_at is one day after 8.1.3 so this one sorts first in the admin header.
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.4', '2099-01-05T00:00:00Z',
  ARRAY['Blog 頂部新增 Space Pilot 使用指南專區（附網站實際畫面）', '多個頁面加入使用指南入口', '帳戶頁底部加入語言選擇（管理員）']::text[],
  ARRAY['語言掣改為列出所有語言（管理員）', 'Space Pilot 卡片文字改為「查看戰績」', '修正手機選單第一項被頂部按鈕遮住', '關於頁標語加白色外框', '修正輪流賽紀錄比分顯示 0:0']::text[],
  ARRAY['計分板 Demo 只保留在 404 頁面']::text[]
) ON CONFLICT (version) DO NOTHING;
