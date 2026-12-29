INSERT INTO public.app_versions (version,released_at,adds,changes,removes)
VALUES ('8.1.37',now(),ARRAY['後台七日雙房時間表、同價改期及免費新增會員或訪客預約'],
ARRAY['取消時將實付金額及已用 Credit 退回會員帳戶，收回相關積分','同步更新房間時段、站內通知及操作紀錄'],
ARRAY['移除舊版改期頁的試算面板']) ON CONFLICT (version) DO NOTHING;
