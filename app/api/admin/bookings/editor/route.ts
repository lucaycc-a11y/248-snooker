import { NextResponse } from 'next/server'
import { withAdminSecurity } from '@/lib/security/admin-wrapper'
import { getLegacyServiceSupabase } from '@/lib/supabase/legacy'
import { loadPeriods, periodForStart, slotBounds } from '@/lib/booking/server'
import { calculatePrice } from '@/lib/pricing'
import { sendWeatherChangeConfirmation } from '@/lib/resend/template-send'

export const dynamic = 'force-dynamic'
const fail = (error: string, status = 409) => NextResponse.json({ error }, { status })
const hkToday = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Hong_Kong' }).format(new Date())
const hour = (time: string) => Number(time.slice(0,2)) + Number(time.slice(3,5))/60
const fields = 'id,date,start_time,end_time,duration_hours,table_number,total_price,subtotal,promo_discount,credit_discount,points_discount,points_redeemed,updated_at,member_code,human_code,is_free_booking,admin_note,user_id,slot_id'
const validDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date

export const GET = withAdminSecurity(async req => {
  const db = getLegacyServiceSupabase()
  const today = hkToday()
  const week = new URL(req.url).searchParams.get('week') || today
  if (!validDate(week)) return fail('DATE',400)
  const until = new Date(Date.parse(week)+7*86400000).toISOString().slice(0,10)
  const [orders, slots, maintenance, periods, tests] = await Promise.all([
    db.from('bookings').select(fields).eq('status','confirmed').eq('is_test',false).gte('date',today).order('date').limit(1000),
    db.from('slots').select('id,date,start_time,duration_hours,table_number,status,locked_until').eq('is_test',false)
      .in('status',['booked','locked']).gte('date',week).lt('date',until),
    db.from('maintenance_log').select('date,start_time,end_time,table_number').gte('date',week).lt('date',until),
    loadPeriods(),
    db.from('bookings').select('date,start_time,duration_hours,table_number,human_code')
      .eq('is_test',true).eq('status','confirmed').gte('date',week).lt('date',until).order('start_time'),
  ])
  if (!tests.data || !orders.data || !slots.data || !maintenance.data || !periods.length || orders.data.length>=1000 || slots.data.length>=1000 || maintenance.data.length>=1000) return fail('LOAD',503)
  const ids = orders.data.map(b => b.id)
  const earned = new Map<string,number>()
  for (let offset=0; offset<ids.length; offset+=100) {
    const points = await db.from('points_ledger').select('reference_id,points').eq('type','booking').in('reference_id',ids.slice(offset,offset+100))
    if (!points.data) return fail('LOAD',503)
    for (const p of points.data) earned.set(p.reference_id,(earned.get(p.reference_id) || 0)+Number(p.points))
  }
  const names = new Map<string,string>()
  const members = [...new Set(orders.data.map(b=>b.user_id).filter(Boolean))]
  for (let offset=0;offset<members.length;offset+=100) {
    const {data}=await db.from('users').select('id,display_name').in('id',members.slice(offset,offset+100))
    for (const u of data ?? []) if (u.display_name) names.set(u.id,u.display_name)
  }
  const booked = new Set(orders.data.map(b => b.slot_id))
  const blocks = slots.data.filter(s => !booked.has(s.id) && (s.status==='booked' || Date.parse(s.locked_until)>Date.now()))
    .map(s => ({date:s.date,room:s.table_number,label:s.status==='locked'?'暫時保留':'已佔用',start:hour(s.start_time),len:Number(s.duration_hours)}))
  for (const m of maintenance.data) {
    const start = m.start_time ? hour(m.start_time) : 0
    const end = (m.end_time && hour(m.end_time)) || 24
    for(const room of m.table_number ? [m.table_number] : [1,2]) blocks.push({date:m.date,room,start,len:end-start,label:'維修'})
  }
  const rows = orders.data.map(b => ({
    id:b.id,date:b.date,start:hour(b.start_time),len:Number(b.duration_hours),room:b.table_number,
    name:names.get(b.user_id)??null,code:b.member_code,ref:b.human_code,guest:!b.user_id && b.admin_note?.startsWith('訪客：') ? b.admin_note.slice(3) : '',
    manual:!!b.is_free_booking && Number(b.total_price)===0 && !b.credit_discount,
    paid:Number(b.total_price),used:b.credit_discount,earned:earned.get(b.id)||0,revision:b.updated_at,
    total:Number(b.subtotal ?? Number(b.total_price)+b.promo_discount+b.credit_discount+b.points_discount),
  }))
  return NextResponse.json({rows,blocks,periods,tests:tests.data.map(t=>({
    date:t.date,room:t.table_number,start:hour(t.start_time),len:Number(t.duration_hours),ref:t.human_code
  }))},{headers:{'Cache-Control':'private, no-store'}})
})

const reasons = {ask:'客人要求取消預約',venue:'因場地原因取消預約',rebook:'時段收費不同，取消後重新預約'}
export const POST = withAdminSecurity(async (req, admin) => {
  const body = await req.json().catch(()=>null)
  if (!body || !['move','cancel','add'].includes(body.action)) return fail('INVALID',400)
  const db = getLegacyServiceSupabase()
  const { action, date, room, start, len, id, revision, reason } = body
  const message = body.notify && typeof body.message==='string' ? body.message.trim() : ''
  if (message.length>1500 || (body.notify && !message)) return fail('MESSAGE',400)
  const args: Record<string,unknown> = {action,len,message}
  let previous: {date:string;start:string;end:string;room:number}|undefined
  if (action!=='add') {
    if (typeof id!=='string' || !/^[a-f0-9-]{36}$/i.test(id)) return fail('INVALID',400)
    const {data:b} = await db.from('bookings').select(fields).eq('id',id).eq('status','confirmed').eq('is_test',false).maybeSingle()
    if (!b || b.updated_at!==revision || b.date!==body.oldDate || hour(b.start_time)!==body.oldStart || b.table_number!==body.oldRoom ||
      Number(b.duration_hours)!==len || Number(b.total_price)!==body.paid || b.credit_discount!==body.used) return fail('STALE')
    Object.assign(args,{id,revision,owner:b.user_id,oldDate:b.date,oldRoom:b.table_number,oldStart:b.start_time,paid:b.total_price,used:b.credit_discount})
    if (b.user_id) previous={date:b.date,start:b.start_time,end:b.end_time,room:b.table_number}
    if (action==='cancel') {
      if (reason!=='ask' && reason!=='venue' && reason!=='rebook') return fail('INVALID',400)
      args.reason=reasons[reason as keyof typeof reasons]
    }
  } else {
    if(typeof body.code!=='string'||typeof body.guest!=='string'||body.guest.length>60||body.code.length>80||body.notify||len>4) return fail('INVALID',400)
    args.code=body.code.trim().toUpperCase()
    args.guest=body.guest.trim()
    if (body.member && !args.code) return fail('MEMBER')
  }
  if (!Number.isInteger(len)||len<1||len>6) return fail('INVALID_SLOT')
  if (action!=='cancel') {
    if (typeof date!=='string'||!validDate(date)||date<hkToday()||![1,2].includes(room)||!Number.isInteger(start)||start<0||start+len>24) return fail('INVALID_SLOT')
    const periods=await loadPeriods()
    const weekend=[0,6].includes(new Date(date).getUTCDay())
    for(let h=start;h<start+len;h++) {
      if(!periods.some(p=>(p.days==='all'||p.days===(weekend?'weekend':'weekday'))&&hour(p.start)<=h&&(hour(p.end)||24)>=h+1)) return fail('INVALID_SLOT')
    }
    const {slotStart,slotEnd}=slotBounds(date,start,len)
    const quote=calculatePrice(slotStart,slotEnd,{discount:1,multiplier:1},periods).total
    Object.assign(args,{date,room,start,quote,period:periodForStart(start,weekend,periods)})
  }
  const {data,error}=await db.rpc('admin_edit_reservation_v1',{actor:admin.id,args})
  if(error || !data?.id) {
    const code=error?.message
    return fail(error?.code==='23505'?'SLOT_TAKEN':code && ['STALE','MEMBER','INVALID_SLOT','PRICE_CHANGED','SLOT_TAKEN','CHECK_PAYMENT','CHECK_SLOT'].includes(code)?code:'FAILED')
  }
  let email:boolean|null=null
  if (action==='move' && previous) {
    try { email=!!(await sendWeatherChangeConfirmation(data.id,previous)).emailId } catch { email=false }
  }
  return NextResponse.json({...data,email})
})
