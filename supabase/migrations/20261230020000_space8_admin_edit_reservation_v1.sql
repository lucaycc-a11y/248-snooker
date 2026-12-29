-- The only caller is the authenticated Admin API. No changes to existing orders on install.
create or replace function public.admin_edit_reservation_v1(actor uuid, args jsonb)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $fn$
declare
  op text := args->>'action';
  staff text;
  b public.bookings%rowtype;
  prior jsonb;
  who uuid;
  target date := (args->>'date')::date;
  room int := (args->>'room')::int;
  h int := (args->>'start')::int;
  len int := (args->>'len')::int;
  t timestamp;
  finish timestamp;
  sid uuid;
  earned int := 0;
  amount int := 0;
  balance int;
  reason text := args->>'reason';
  msg text := nullif(trim(args->>'message'),'');
  localnow timestamp := now() at time zone 'Asia/Hong_Kong';
begin
  select email into staff from public.admin_users
    where user_id=actor and invite_status='active' and is_active is not false;
  if staff is null or op is null or op not in ('add','cancel','move') then raise exception 'DENIED'; end if;
  if op <> 'add' then
    select * into b from public.bookings where id=(args->>'id')::uuid and not is_test for update;
    if not found or b.status is distinct from 'confirmed'
      or b.updated_at is distinct from (args->>'revision')::timestamptz
      or b.date is distinct from (args->>'oldDate')::date
      or b.start_time is distinct from (args->>'oldStart')::time
      or b.table_number is distinct from (args->>'oldRoom')::int
      or b.duration_hours is distinct from len::numeric
      or b.total_price is distinct from (args->>'paid')::numeric
      or b.credit_discount is distinct from (args->>'used')::int
      or b.user_id is distinct from (args->>'owner')::uuid
      or b.date+b.start_time+make_interval(hours=>len)<=localnow then raise exception 'STALE'; end if;
    who := b.user_id;
    prior := jsonb_build_object('date',b.date,'room',b.table_number,'start',b.start_time,'status',b.status,'slot',b.slot_id);
    if not exists(select 1 from public.slots s where s.id=b.slot_id and s.status='booked'
        and s.date=b.date and s.start_time=b.start_time and s.table_number=b.table_number
        and s.duration_hours=len and not s.is_test)
        or exists(select 1 from public.bookings x where x.slot_id=b.slot_id and x.id<>b.id and x.status='confirmed')
        then raise exception 'CHECK_SLOT'; end if;
  end if;
  if op='cancel' then
    if coalesce(length(reason),0)<3 or b.points_redeemed<>0 or b.total_price<0 or b.credit_discount<0
       or b.total_price<>trunc(b.total_price) then raise exception 'CHECK_PAYMENT'; end if;
    amount := b.total_price::int+b.credit_discount;
    if amount>0 and (who is null or exists(select 1 from public.credits_ledger where reference_id=b.id and type='refund')) then
      raise exception 'CHECK_PAYMENT';
    end if;
    select coalesce(sum(points),0) into earned from public.points_ledger where reference_id=b.id and type='booking' and user_id=who;
    update public.bookings set status='admin_cancelled', cancellation_reason=reason,updated_at=now() where id=b.id;
    update public.slots set status='available',locked_until=null,locked_by=null where id=b.slot_id and status='booked';
    if not found then raise exception 'STALE'; end if;
    perform public.reverse_booking_points(who,earned,b.id,'取消預約收回積分');
    if amount>0 then
      balance := public.wallet_apply(who,amount,'refund',b.id,'取消預約退回 Credit',actor);
    end if;
    insert into public.cancellation_log(booking_id,admin_id,reason,compensation_type,compensation_value)
      values(b.id,actor,reason,case when amount>0 then 'credit' else 'none' end,amount);
  else
    if target is null or room is null or room not in (1,2) or h is null or h not between 0 and 23
       or len is null or len not between 1 and 6 or h+len>24 or nullif(args->>'period','') is null
       then raise exception 'INVALID_SLOT'; end if;
    t := target+make_time(h,0,0);
    finish := t+make_interval(hours=>len);
    if t<=localnow then raise exception 'INVALID_SLOT'; end if;
    if op='move' then
      if b.date+b.start_time<=localnow or (b.date+b.start_time=t and b.table_number=room) then raise exception 'STALE'; end if;
      if not (coalesce(b.is_free_booking,false) and b.total_price=0 and b.credit_discount=0)
        and (args->>'quote')::numeric is distinct from coalesce(b.subtotal,b.total_price+b.credit_discount+b.promo_discount+b.points_discount)
        then raise exception 'PRICE_CHANGED'; end if;
    elsif nullif(args->>'code','') is not null then
      select id into who from public.users where member_code=args->>'code' and is_deleted is not true and is_blacklisted is not true;
      if who is null then raise exception 'MEMBER'; end if;
    end if;
    -- Same per-room advisory lock as find_or_lock_slot.
    perform pg_advisory_xact_lock(hashtextextended(room::text,0));
    if exists(select 1 from public.slots s where s.table_number=room and not s.is_test and s.id is distinct from b.slot_id
       and s.date between target-1 and target and (s.status='booked' or (s.status='locked' and s.locked_until>now()))
       and s.date+s.start_time<finish and s.date+s.start_time+s.duration_hours*interval '1 hour'>t)
      or exists(select 1 from public.bookings x where x.table_number=room and not x.is_test and x.id is distinct from b.id
       and x.status='confirmed' and x.date between target-1 and target and x.date+x.start_time<finish
       and x.date+x.start_time+x.duration_hours*interval '1 hour'>t)
      or exists(select 1 from public.maintenance_log m where m.date=target and (m.table_number=room or m.table_number is null)
       and target+coalesce(m.start_time,'00:00'::time)<finish and target+coalesce(nullif(m.end_time,'00:00'::time),'24:00'::time)>t)
      then raise exception 'SLOT_TAKEN'; end if;
    if op='move' then
      update public.slots set status='available',locked_until=null,locked_by=null where id=b.slot_id and status='booked';
      if not found then raise exception 'STALE'; end if;
    end if;
    update public.slots set status='available',locked_until=null,locked_by=null where table_number=room and date=target and start_time=t::time and not is_test and status='locked' and locked_until<=now();
    insert into public.slots(date,start_time,end_time,duration_hours,price,status,table_number,is_test)
      values(target,t::time,finish::time,len,coalesce(b.total_price,0),'booked',room,false) returning id into sid;
    if op='move' then
      update public.bookings set slot_id=sid,date=target,start_time=t::time,end_time=finish::time,table_number=room,
        period=args->>'period',rescheduled_at=now(),reschedule_count=reschedule_count+1,updated_at=now() where id=b.id;
    else
      insert into public.bookings(user_id,slot_id,date,start_time,end_time,duration_hours,period,total_price,status,table_number,
        payment_method,is_free_booking,admin_note,is_test,door_visible)
        values(who,sid,target,t::time,finish::time,len,args->>'period',0,'confirmed',room,'free',true,
          case when who is null then '訪客：'||left(coalesce(args->>'guest',''),60) else '後台新增' end,false,who is not null)
        returning id into b.id;
    end if;
  end if;
  if who is not null and msg is not null then
    perform public.notify_member(who,case when op='cancel' then '預約已取消' else '預約已更改' end,msg,case when amount>0 then 'credit' else 'system' end);
  end if;
  insert into public.audit_log(admin_user_id,admin_email,action,target_table,target_id,before_value,after_value)
    values(actor,staff,'admin_booking_'||op,'bookings',b.id::text,prior,jsonb_build_object('date',target,'room',room,'start',h,'slot',sid,'credit',amount,'reason',reason,'points_reversed',earned));
  return jsonb_build_object('id',b.id,'credit',amount,'earned',earned,'balance',balance,'notified',who is not null and msg is not null);
end;
$fn$;
revoke all on function public.admin_edit_reservation_v1(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.admin_edit_reservation_v1(uuid,jsonb) to service_role;
