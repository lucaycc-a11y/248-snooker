/**
 * CS 中心 API (admin only).
 *
 * GET  ?view=cases&status=active|open|pending|resolved&q=   case list
 *      ?view=case&id=                                       one case with notes + customer
 *      ?view=customers&q=                                   find a customer
 *      ?view=templates                                      reply templates
 * POST { action, ... }  see ACTIONS below. Every action is audited; nothing here moves money.
 */
import { NextResponse } from 'next/server'
import { withAdminSecurity } from '@/lib/security/admin-wrapper'
import { getLegacyServiceSupabase } from '@/lib/supabase/legacy'
import { writeAdminActionLog } from '@/lib/admin/audit'
import { rateLimit } from '@/lib/rate-limit'
import {
  CS_NOTE_KINDS,
  addCaseNote,
  applyVerdict,
  createCase,
  fillTemplate,
  findCustomers,
  getCase,
  getCustomer,
  isCsCategory,
  isCsStatus,
  listCases,
  updateCase,
} from '@/lib/cs/core'
import { issueCsOtp, verifyCsOtp } from '@/lib/cs/otp'
import { checkCsAvailability, createCsPaymentLink, emailPaymentLinkToCustomer, quoteCsSlot, refreshCsPaymentLink } from '@/lib/cs/paymentLink'
import { runAutoDiagnose } from '@/lib/cs/autoDiagnose'
import { sparkAsk, sparkDiagnose, sparkDraftReply, sparkResolution, sparkTriage } from '@/lib/cs/spark'
import { splitVerdict } from '@/lib/cs/verdict'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v)
const s = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const err = (message: string, status = 400) => NextResponse.json({ error: message }, { status })

export const GET = withAdminSecurity(
  async (req) => {
    const url = new URL(req.url)
    const view = url.searchParams.get('view')
    if (view === 'cases') {
      const st = url.searchParams.get('status')
      const status = st === 'active' || isCsStatus(st) ? st : 'active'
      return NextResponse.json({ cases: await listCases({ status, q: s(url.searchParams.get('q'), 60) }) })
    }
    if (view === 'case') {
      const id = url.searchParams.get('id')
      if (!isUuid(id)) return err('工單編號無效')
      const found = await getCase(id)
      if (!found) return err('找不到工單', 404)
      return NextResponse.json(found)
    }
    if (view === 'customers') {
      return NextResponse.json({ customers: await findCustomers(s(url.searchParams.get('q'), 80)) })
    }
    if (view === 'templates') {
      const { data } = await getLegacyServiceSupabase().from('cs_templates').select('*').order('category').order('title')
      return NextResponse.json({ templates: data ?? [] })
    }
    return err('Unknown view')
  },
  { csrf: false },
)

type Body = Record<string, unknown>

export const POST = withAdminSecurity(
  async (req, admin) => {
    const body = (await req.json().catch(() => null)) as Body | null
    const action = typeof body?.action === 'string' ? body.action : ''
    if (!body) return err('資料無效')
    const adminEmail = admin.email ?? 'unknown'
    const caseId = isUuid(body.caseId) ? body.caseId : null
    const audit = async (actionType: string, targetId: string | undefined, after: Record<string, unknown>) => {
      try {
        await writeAdminActionLog({ adminUserId: admin.id, adminEmail, actionType, targetTable: 'cs_cases', targetId, afterJsonb: after })
      } catch {
        /* audit is best-effort */
      }
    }
    const url = new URL(req.url)
    const SPARK_ACTIONS = ['spark_ask', 'spark_diagnose', 'spark_reply', 'spark_triage', 'spark_resolve', 'auto_diagnose']
    if (SPARK_ACTIONS.includes(action) && !process.env.MIMO_API_KEY) return err('Spark 未啟用：伺服器缺少 MIMO_API_KEY，請在 Vercel 環境變數加入並重新部署', 503)

    switch (action) {
      case 'create_case': {
        const subject = s(body.subject, 200)
        if (subject.length < 3) return err('請填寫工單標題')
        const category = isCsCategory(body.category) ? body.category : 'other'
        const userId = isUuid(body.userId) ? body.userId : null
        const customer = userId ? await getCustomer(userId) : null
        const created = await createCase({
          admin: { email: adminEmail },
          category,
          subject,
          detail: s(body.detail, 4000) || null,
          userId,
          customerEmail: customer?.email ?? null,
          bookingCode: s(body.bookingCode, 40) || null,
        })
        await audit('cs_case_created', created.id, { category, subject })
        return NextResponse.json({ case: created })
      }

      case 'update_case': {
        if (!caseId) return err('工單編號無效')
        if (body.status === 'resolved' && s(body.resolutionNote, 2000).length < 3) return err('結案前請填寫解決方法')
        const updated = await updateCase(caseId, { email: adminEmail }, {
          status: isCsStatus(body.status) ? body.status : undefined,
          category: isCsCategory(body.category) ? body.category : undefined,
          resolutionNote: typeof body.resolutionNote === 'string' ? s(body.resolutionNote, 2000) : undefined,
          websiteIssue: typeof body.websiteIssue === 'boolean' ? body.websiteIssue : undefined,
        })
        if (!updated) return err('找不到工單', 404)
        await audit('cs_case_updated', caseId, { status: updated.status, category: updated.category, websiteIssue: updated.website_issue })
        return NextResponse.json({ case: updated })
      }

      case 'attach_customer': {
        if (!caseId || !isUuid(body.userId)) return err('資料無效')
        const customer = await getCustomer(body.userId)
        if (!customer) return err('找不到這位會員', 404)
        const { error } = await getLegacyServiceSupabase()
          .from('cs_cases')
          .update({ user_id: customer.id, customer_email: customer.email, identity_verified_at: null, identity_skipped_at: null, updated_at: new Date().toISOString() })
          .eq('id', caseId)
        if (error) return err('儲存失敗', 500)
        await addCaseNote(caseId, adminEmail, 'system', `已連結會員 ${customer.memberCode ?? ''}`.trim())
        await audit('cs_case_customer_attached', caseId, { userId: customer.id })
        return NextResponse.json({ ok: true })
      }

      case 'add_note': {
        if (!caseId) return err('工單編號無效')
        const text = s(body.body, 4000)
        if (!text) return err('請輸入內容')
        const kind = typeof body.kind === 'string' && (CS_NOTE_KINDS as readonly string[]).includes(body.kind) && body.kind !== 'otp' && body.kind !== 'system' ? (body.kind as (typeof CS_NOTE_KINDS)[number]) : 'note'
        await addCaseNote(caseId, adminEmail, kind, text)
        return NextResponse.json({ ok: true })
      }

      case 'otp_send': {
        if (!isUuid(body.userId)) return err('請先選擇會員')
        const out = await issueCsOtp({ userId: body.userId, adminEmail, caseId })
        await audit('cs_otp_sent', caseId ?? undefined, { userId: body.userId, ok: out.ok })
        return out.ok ? NextResponse.json(out) : err(out.error, 400)
      }

      case 'otp_verify': {
        if (!isUuid(body.userId)) return err('請先選擇會員')
        const out = await verifyCsOtp({ userId: body.userId, code: s(body.code, 6), adminEmail, caseId })
        await audit('cs_otp_verified', caseId ?? undefined, { userId: body.userId, ok: out.ok })
        return out.ok ? NextResponse.json(out) : err(out.error, 400)
      }

      case 'link_create': {
        if (!isUuid(body.userId)) return err('請先選擇會員')
        // Workflow rule: no payment link until the customer's identity was verified on this case.
        if (!caseId) return err('付款連結須在工單內生成，請先建立工單並核對身份', 403)
        const gate = await getCase(caseId)
        if (!gate || gate.case.user_id !== body.userId) return err('工單未連結這位會員', 403)
        if (!gate.case.identity_verified_at) return err('請先完成身份核對（電郵驗證碼），才可生成付款連結', 403)
        const out = await createCsPaymentLink({
          admin: { id: admin.id, email: adminEmail },
          userId: body.userId,
          date: s(body.date, 10),
          startHour: Number(body.startHour),
          duration: Number(body.duration),
          tableNumber: Number(body.tableNumber) === 2 ? 2 : 1,
          caseId,
          customPrice: body.price === undefined || body.price === null || body.price === '' ? null : Number(body.price),
          origin: url.origin,
          hostname: url.hostname,
        })
        return out.ok ? NextResponse.json(out) : err(out.error, 409)
      }

      case 'change_estimate': {
        if (!isUuid(body.bookingId)) return err('請選擇預約')
        const db = getLegacyServiceSupabase()
        const { data: order, error } = await db.from('bookings')
          .select('user_id,total_price,status').eq('id', body.bookingId).maybeSingle()
        if (error || !order?.user_id || order.status !== 'confirmed' || order.total_price == null) {
          return err('只可估算已確認的會員預約。', 409)
        }
        const startHour = Number(body.startHour)
        const duration = Number(body.duration)
        if (startHour < 0 || startHour + duration > 24) return err('請選擇同日的有效時段。')
        const quote = await quoteCsSlot({ userId: order.user_id, date: s(body.date, 10), startHour, duration })
        if (!quote.ok) return err(quote.error)
        const [wallet, holds] = await Promise.all([
          db.from('users').select('credits').eq('id', order.user_id).single(),
          db.from('credit_holds').select('credits').eq('user_id', order.user_id).eq('status', 'held'),
        ])
        if (wallet.error || holds.error || wallet.data?.credits == null || !holds.data) return err('未能核對可用 Credit，請稍後重試。', 503)
        const reserved = holds.data.reduce((sum: number, h: { credits: number }) => sum + Number(h.credits), 0)
        const available = Math.max(0, Number(wallet.data.credits) - reserved)
        const original = Number(order.total_price)
        if (![original, available, quote.total].every(Number.isFinite)) return err('未能核對金額。', 409)
        const difference = Math.round((quote.total - original) * 100) / 100
        const used = Math.min(available, Math.max(0, difference))
        return NextResponse.json({ original, total: quote.total, available, used,
          due: Math.round((Math.max(0, difference) - used) * 100) / 100, refund: Math.max(0, -difference) })
      }

      case 'link_quote': {
        if (!isUuid(body.userId)) return err('請先選擇會員')
        const q = await quoteCsSlot({ userId: body.userId, date: s(body.date, 10), startHour: Number(body.startHour), duration: Number(body.duration) })
        return q.ok ? NextResponse.json(q) : err(q.error)
      }

      case 'link_availability': {
        if (!isUuid(body.userId)) return err('請先選擇會員')
        const a = await checkCsAvailability({ userId: body.userId, date: s(body.date, 10), startHour: Number(body.startHour), duration: Number(body.duration), hostname: url.hostname })
        return a.ok ? NextResponse.json(a) : err(a.error)
      }

      case 'link_check': {
        if (!isUuid(body.bookingId)) return err('預約編號無效')
        const out = await refreshCsPaymentLink({ bookingId: body.bookingId, hostname: url.hostname, adminEmail, caseId })
        if (!out) return err('找不到這張預約的全託管付款單', 404)
        await audit('cs_payment_link_checked', body.bookingId, { outcome: out.outcome })
        return NextResponse.json(out)
      }

      case 'link_email': {
        if (!isUuid(body.userId)) return err('請先選擇會員')
        const link = s(body.url, 2000)
        if (!/^https:\/\//.test(link)) return err('連結無效')
        const out = await emailPaymentLinkToCustomer({
          userId: body.userId,
          url: link,
          humanCode: s(body.humanCode, 40),
          amount: Number(body.amount) || 0,
          summary: s(body.summary, 120),
          adminEmail,
          caseId,
        })
        return out.ok ? NextResponse.json(out) : err(out.error, 502)
      }

      case 'template_save': {
        const title = s(body.title, 80)
        const text = s(body.body, 3000)
        if (!title || !text) return err('請填寫標題和內容')
        const category = isCsCategory(body.category) ? body.category : 'other'
        const db = getLegacyServiceSupabase()
        const row = { title, body: text, category, updated_by: adminEmail, updated_at: new Date().toISOString() }
        const { error } = isUuid(body.id) ? await db.from('cs_templates').update(row).eq('id', body.id) : await db.from('cs_templates').insert(row)
        if (error) return err('儲存失敗', 500)
        await audit('cs_template_saved', undefined, { title })
        return NextResponse.json({ ok: true })
      }

      case 'template_delete': {
        if (!isUuid(body.id)) return err('範本無效')
        const { error } = await getLegacyServiceSupabase().from('cs_templates').delete().eq('id', body.id)
        if (error) return err('刪除失敗', 500)
        await audit('cs_template_deleted', undefined, { id: body.id })
        return NextResponse.json({ ok: true })
      }

      case 'template_fill': {
        const customer = isUuid(body.userId) ? await getCustomer(body.userId) : null
        const text = fillTemplate(s(body.body, 3000), {
          name: customer?.displayName ?? '',
          code: s(body.code, 40),
          link: s(body.link, 2000),
          result: s(body.result, 300),
        })
        return NextResponse.json({ text })
      }

      case 'delete_case': {
        if (!caseId) return err('工單編號無效')
        const db = getLegacyServiceSupabase()
        const found = await getCase(caseId)
        if (!found) return err('找不到工單', 404)
        // Keep payment-link records (they point at real bookings); drop the ephemeral OTP rows; notes cascade.
        await db.from('cs_payment_links').update({ case_id: null }).eq('case_id', caseId)
        await db.from('cs_otp_challenges').delete().eq('case_id', caseId)
        const { error } = await db.from('cs_cases').delete().eq('id', caseId)
        if (error) return err('刪除失敗', 500)
        await audit('cs_case_deleted', caseId, { subject: found.case.subject, status: found.case.status })
        return NextResponse.json({ ok: true })
      }

      case 'identity_skip': {
        if (!caseId) return err('工單編號無效')
        await getLegacyServiceSupabase().from('cs_cases').update({ identity_skipped_at: new Date().toISOString() }).eq('id', caseId)
        await addCaseNote(caseId, adminEmail, 'system', '已略過身份核對（此工單不涉及付款連結）')
        await audit('cs_identity_skipped', caseId, {})
        return NextResponse.json({ ok: true })
      }

      case 'spark_triage': {
        const raw = s(body.text, 1500)
        if (raw.length < 5) return err('請貼上客人的訊息')
        if (!(await rateLimit('cs_spark', `user:${admin.id}`, 10, 60))) return err('太頻密，請稍後再試', 429)
        const out = await sparkTriage(raw)
        await audit('cs_spark_triage', undefined, { ok: out.ok })
        return out.ok ? NextResponse.json(out.triage) : err(out.error, 502)
      }

      case 'spark_resolve': {
        if (!caseId) return err('工單編號無效')
        if (!(await rateLimit('cs_spark', `user:${admin.id}`, 10, 60))) return err('太頻密，請稍後再試', 429)
        const found = await getCase(caseId)
        if (!found) return err('找不到工單', 404)
        const out = await sparkResolution(found.case, found.notes)
        await audit('cs_spark_resolve', caseId, { ok: out.ok })
        return out.ok ? NextResponse.json({ text: out.text }) : err(out.error, 502)
      }

      case 'booking_for_case': {
        if (!caseId) return err('工單編號無效')
        const found = await getCase(caseId)
        const code = found?.case.booking_code ?? ''
        if (!found || !/^[A-Za-z0-9_-]{4,40}$/.test(code)) return NextResponse.json({ booking: null })
        const { data } = await getLegacyServiceSupabase()
          .from('bookings')
          .select('id, human_code, date, start_time, duration_hours, table_number, status, total_price')
          .or(`human_code.eq.${code.toUpperCase()},booking_reference.eq.${code}`)
          .limit(1)
          .maybeSingle()
        if (!data) return NextResponse.json({ booking: null })
        const b = data as Record<string, unknown>
        return NextResponse.json({
          booking: {
            id: String(b.id),
            humanCode: typeof b.human_code === 'string' ? b.human_code : code,
            date: String(b.date),
            startHour: Number.parseInt(String(b.start_time).slice(0, 2), 10),
            duration: Number(b.duration_hours),
            table: Number(b.table_number),
            status: String(b.status),
            amount: Number(b.total_price),
          },
        })
      }

      case 'auto_diagnose': {
        if (!caseId) return err('工單編號無效')
        if (!(await rateLimit('cs_spark', `user:${admin.id}`, 10, 60))) return err('太頻密，請稍後再試', 429)
        const out = await runAutoDiagnose({ caseId, adminEmail, force: body.force === true })
        await audit('cs_auto_diagnose', caseId, { ok: out.ok, emailed: out.ok ? out.emailed : false })
        return out.ok ? NextResponse.json(out) : err(out.error, 502)
      }

      case 'spark_ask': {
        const prompt = s(body.prompt, 800)
        if (prompt.length < 3) return err('請輸入問題')
        if (!(await rateLimit('cs_spark', `user:${admin.id}`, 10, 60))) return err('太頻密，請稍後再試', 429)
        const out = await sparkAsk(prompt)
        await audit('cs_spark_ask', undefined, { steps: out.steps.map((x) => x.tool), ok: !!out.text })
        return out.text ? NextResponse.json({ text: out.text, steps: out.steps }) : err(out.error ?? 'Spark 沒有回應', 502)
      }

      case 'spark_diagnose':
      case 'spark_reply': {
        if (!caseId) return err('請先建立工單')
        if (!(await rateLimit('cs_spark', `user:${admin.id}`, 10, 60))) return err('太頻密，請稍後再試', 429)
        const found = await getCase(caseId)
        if (!found) return err('找不到工單', 404)
        const extra = s(body.extra, 600)
        const memberCode = found.customer?.memberCode ?? null
        if (action === 'spark_diagnose') {
          const out = await sparkDiagnose(found.case, found.notes, memberCode, extra)
          const parsed = out.text ? splitVerdict(out.text) : null
          if (parsed) {
            await addCaseNote(caseId, 'Spark', 'spark', parsed.text)
            if (parsed.verdict) await applyVerdict(caseId, parsed.verdict, adminEmail, { notifyOwner: true })
          }
          await audit('cs_spark_diagnose', caseId, { steps: out.steps.map((x) => x.tool), ok: !!out.text, verdict: parsed?.verdict?.type ?? null })
          return parsed ? NextResponse.json({ text: parsed.text, verdict: parsed.verdict, steps: out.steps }) : err(out.error ?? 'Spark 沒有回應', 502)
        }
        const out = await sparkDraftReply(found.case, found.notes, memberCode, extra)
        await audit('cs_spark_reply', caseId, { steps: out.steps.map((x) => x.tool), ok: !!out.text })
        if (!out.text) return err(out.error ?? 'Spark 沒有回應', 502)
        const text = fillTemplate(out.text, { name: found.customer?.displayName ?? '', code: s(body.code, 40), link: s(body.link, 2000), result: s(body.result, 300) })
        return NextResponse.json({ text, steps: out.steps })
      }

      default:
        return err('Unknown action')
    }
  },
  { rateLimit: { bucket: 'admin_cs', max: 90, windowSeconds: 60, identifierType: 'user' } },
)
