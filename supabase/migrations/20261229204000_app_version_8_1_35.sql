INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.35', now(),
  ARRAY['管理員測試：按情況搜尋操作、工單身份核對及付款連結捷徑','改期費用試算：顯示可用 Credit 及預計差額，不會扣款'],
  ARRAY['天氣改期後發送確認電郵，列明原有及最新時段','區分只取消預約及天氣取消補償'],
  ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
