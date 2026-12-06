INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.75', '2099-01-01T00:00:00Z',
  ARRAY['聖誕預覽（管理員）：Apple 節日配色（森林綠、青綠、牛油黃、薄荷奶白）、分層柔和下雪（顯示喺介面底下）、Space Pilot 聖誕文案'],
  ARRAY['Space Pilot 頁面 hero 重新排版：標題放大、說明文字平衡斷行、按鈕加大並將獨家備註移到按鈕下方'],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
