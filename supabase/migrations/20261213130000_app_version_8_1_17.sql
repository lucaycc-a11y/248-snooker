INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.17', '2099-01-15T00:00:00Z',
  ARRAY['會員選單新增 Space Pilot（管理員）','對戰分頁新增「多人對戰紀錄」「雙人對戰紀錄」快速按鈕']::text[],
  ARRAY['「精華與相片」分頁改名為「相片」']::text[],
  ARRAY['移除「我的精華」']::text[])
ON CONFLICT (version) DO NOTHING;
