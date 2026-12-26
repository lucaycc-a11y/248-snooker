-- Member avatar from the website, sharing the iPad's records.
--
-- The iPad agent already added (applied on production 2026-12-25):
--   member_set_avatar(p_photo_id uuid)   -- member picks one of their saved 'avatar' photos
--   pilot_set_member_avatar(...)         -- iPad sets it directly
-- Both write users.avatar_url = the pilot-photo Edge Function URL, so the website
-- and the iPad show the same picture. This migration lets the website join in:
--
--  1. pilot_photos.device_id becomes nullable, and a new `source` column says where
--     a photo came from ('ipad' or 'web'). Website uploads have no iPad, so their
--     device_id is NULL. Existing rows keep their device and get source = 'ipad'.
--     Nothing reads device_id to show a photo; the Edge Function only matches it
--     for iPad video pairing, where NULL never matches.
--  2. member_clear_avatar(): restores the sign-in provider (Google) picture and
--     soft-deletes the member's avatar photos. It acts only on auth.uid().
--
-- The website upload itself runs server-side (service role): it stores the file
-- under <member id>/, inserts the pilot_photos row with source = 'web', then calls
-- member_set_avatar(p_photo_id) as the signed-in member.

alter table public.pilot_photos
  alter column device_id drop not null;

alter table public.pilot_photos
  add column if not exists source text not null default 'ipad';

alter table public.pilot_photos
  drop constraint if exists pilot_photos_source_check;
alter table public.pilot_photos
  add constraint pilot_photos_source_check check (source in ('ipad', 'web'));

-- An iPad photo must name its iPad; only website photos may leave it empty.
alter table public.pilot_photos
  drop constraint if exists pilot_photos_device_by_source;
alter table public.pilot_photos
  add constraint pilot_photos_device_by_source
  check (source = 'web' or device_id is not null);

create or replace function public.member_clear_avatar()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_fallback text;
begin
  if auth.uid() is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  select coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture')
    into v_fallback
    from auth.users u
   where u.id = auth.uid();

  if v_fallback is null or v_fallback !~ '^https://' then
    v_fallback := null;
  end if;

  update public.users
     set avatar_url = v_fallback
   where id = auth.uid();

  update public.pilot_photos
     set deleted_at = now()
   where owner_user_id = auth.uid()
     and kind = 'avatar'
     and deleted_at is null;

  return jsonb_build_object('ok', true, 'avatar_url', v_fallback);
end
$$;

revoke all on function public.member_clear_avatar() from public, anon;
grant execute on function public.member_clear_avatar() to authenticated;
