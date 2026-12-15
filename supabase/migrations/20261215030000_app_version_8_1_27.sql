INSERT INTO public.app_versions (version, released_at, adds, changes, removes)
VALUES ('8.1.27', now(), ARRAY[]::text[], ARRAY['升級網站底層框架（Next.js 16、React 19），修復已知嚴重套件漏洞；頁面功能同外觀不變']::text[], ARRAY[]::text[])
ON CONFLICT (version) DO NOTHING;
