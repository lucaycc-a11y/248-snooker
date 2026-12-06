-- Apple Wallet beta list: members who may add the SPACE8 card to Apple Wallet.
-- Super admins always can. Service role only — no RLS policies on purpose.
create table if not exists public.wallet_beta_users (
  user_id uuid primary key references public.users(id) on delete cascade,
  created_by uuid,
  created_at timestamptz not null default now()
);

alter table public.wallet_beta_users enable row level security;

revoke all on public.wallet_beta_users from public, anon, authenticated;
grant all on public.wallet_beta_users to service_role;

INSERT INTO public.app_versions (version, released_at, adds, changes, removes) VALUES (
  '8.0.74', '2099-01-01T00:00:00Z',
  ARRAY['Apple Wallet 測試名單：超級管理員可揀邊啲會員用到加入 Apple Wallet','預訂確認電郵加入「加至 Apple銀包」掣（只限測試名單會員）','會員頁 Apple Wallet 掣只喺 iPhone 顯示'],
  ARRAY['Apple Wallet 由只限超級管理員改為超級管理員加測試名單'],
  ARRAY[]::text[]
) ON CONFLICT (version) DO NOTHING;
