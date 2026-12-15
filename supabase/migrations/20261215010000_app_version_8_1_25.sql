INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.25', now(), ARRAY['私隱政策新增「資料加密」及「防範自動化及人工智能攻擊」；網站條款禁止未經授權嘅 AI／自動化工具及漏洞掃描', '網站加入基本保安 HTTP header']::text[], ARRAY[]::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
