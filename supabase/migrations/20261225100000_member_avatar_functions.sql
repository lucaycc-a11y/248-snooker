-- Member avatar: set / clear the signed-in member's own users.avatar_url.
--
-- NOT YET APPLIED. Review, then test on a Supabase branch before production.
--
-- Design notes
--  * users.avatar_url holds either a Google picture URL (existing members) or the
--    same-origin website URL /api/member/pilot/avatar/image?v=<epoch> once a member
--    uploads a portrait on the website.
--  * member_set_avatar only accepts that same-origin URL shape, so a member cannot
--    point their avatar at an arbitrary external URL.
--  * member_clear_avatar restores the Google picture (if any) instead of leaving the
--    member with no avatar, and soft-deletes the member's iPad portrait rows.
--  * Both functions act only on auth.uid(), pin search_path, and are not callable by anon.
--  * users has a protected-columns trigger; avatar_url is on its allow list and the
--    trigger skips non anon/authenticated roles, so SECURITY DEFINER writes pass.

create or replace function public.member_set_avatar(p_avatar_url text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  if p_avatar_url is null
     or p_avatar_url !~ '^/api/member/pilot/avatar/image\?v=[0-9]{1,15}$' then
    return jsonb_build_object('ok', false, 'error', 'BAD_AVATAR_URL');
  end if;

  update public.users
     set avatar_url = p_avatar_url,
         updated_at = now()
   where id = auth.uid();

  return jsonb_build_object('ok', found, 'avatar_url', p_avatar_url);
end
$$;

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

  -- Fall back to the sign-in provider picture (Google), if the member has one.
  select coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture')
    into v_fallback
    from auth.users u
   where u.id = auth.uid();

  if v_fallback is null or v_fallback !~ '^https://' then
    v_fallback := null;
  end if;

  update public.users
     set avatar_url = v_fallback,
         updated_at = now()
   where id = auth.uid();

  update public.pilot_photos
     set deleted_at = now()
   where owner_user_id = auth.uid()
     and kind = 'avatar'
     and deleted_at is null;

  return jsonb_build_object('ok', true, 'avatar_url', v_fallback);
end
$$;

revoke all on function public.member_set_avatar(text) from public, anon;
revoke all on function public.member_clear_avatar() from public, anon;
grant execute on function public.member_set_avatar(text) to authenticated;
grant execute on function public.member_clear_avatar() to authenticated;
