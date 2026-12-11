-- Test version (admin only).
INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.1.11', '2099-01-11T00:00:00Z',
  ARRAY['會員頁加入「加至 Apple 銀包」按鈕（僅限管理員）']::text[],
  ARRAY['預訂確認電郵一律顯示入場 QR Code']::text[],
  ARRAY['預訂確認電郵的會員卡及 Apple 銀包按鈕']::text[]
) ON CONFLICT (version) DO NOTHING;
