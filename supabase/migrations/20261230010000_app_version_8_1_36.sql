INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.36', now(),
  ARRAY['管理員測試：新增「更改／取消預約」時間表，可搜尋已確認預約及試算同等時長的新時段差額'],
  ARRAY['每 30 秒更新時間表及核對原預約，天氣改期前再次核對時段、房間及金額'],
  ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
