'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useCookieLocale, type Copy } from '@/lib/i18n/client-locale'


type PKey = 'openFail' | 'netFail' | 'paid' | 'paidSub' | 'closed' | 'checking' | 'review' | 'reviewSub' | 'opening' | 'payBtn' | 'secure'
const COPY: Copy<PKey> = {
  'zh-HK': { openFail: '未能開啟付款，請稍後再試', netFail: '網絡出現問題，請稍後再試', paid: '已收到繳付', paidSub: '個案已結案，我們已發送確認電郵給你。', closed: '此個案已結案，毋須繳付。', checking: '正在確認你的付款，請勿關閉此頁…', review: '付款確認中', reviewSub: '如你已完成付款，我們核實後會電郵通知你，毋須重複繳付。', opening: '正在前往 KPay…', payBtn: '前往 KPay 繳付', secure: '付款頁由 KPay 提供，資料加密傳輸。' },
  'zh-CN': { openFail: '无法开启付款，请稍后再试', netFail: '网络出现问题，请稍后再试', paid: '已收到付款', paidSub: '案件已结案，我们已发送确认邮件给你。', closed: '此案件已结案，无需付款。', checking: '正在确认你的付款，请勿关闭此页…', review: '付款确认中', reviewSub: '如你已完成付款，我们核实后会邮件通知你，无需重复付款。', opening: '正在前往 KPay…', payBtn: '前往 KPay 付款', secure: '付款页由 KPay 提供，数据加密传输。' },
  en: { openFail: "Couldn't open the payment page. Please try again shortly.", netFail: 'Network problem. Please try again shortly.', paid: 'Payment received', paidSub: "This case is closed. We've emailed you a confirmation.", closed: 'This case is closed. No payment is needed.', checking: 'Confirming your payment. Please keep this page open…', review: 'Confirming payment', reviewSub: "If you've already paid, we'll email you once it's verified. Please don't pay again.", opening: 'Opening KPay…', payBtn: 'Pay with KPay', secure: 'The payment page is provided by KPay. Your data is encrypted in transit.' },
}
type CaseStatus = 'draft' | 'notified' | 'paid' | 'overdue' | 'waived' | 'cancelled'
type View = 'idle' | 'opening' | 'checking' | 'paid' | 'review' | 'error'

const POLL_MS = 3000
const POLL_MAX = 20

export default function PayCaseClient({
  token,
  status,
  amount,
  returnedFromGateway,
}: {
  token: string
  status: CaseStatus
  amount: number
  returnedFromGateway: boolean
}) {
  const [view, setView] = useState<View>(status === 'paid' ? 'paid' : returnedFromGateway ? 'checking' : 'idle')
  const c = COPY[useCookieLocale()]
  const [message, setMessage] = useState('')
  const polls = useRef(0)

  const check = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch(`/api/cases/${token}/status`, { cache: 'no-store' })
      const json: unknown = await res.json()
      const state = typeof json === 'object' && json !== null ? (json as Record<string, unknown>).state : null
      if (state === 'paid') {
        setView('paid')
        return true
      }
      if (state === 'needs_review') {
        setView('review')
        return true
      }
      if (state === 'closed' || state === 'none') {
        setView('idle')
        return true
      }
    } catch {
      // keep polling
    }
    return false
  }, [token])

  useEffect(() => {
    if (view !== 'checking') return
    let cancelled = false
    const tick = async () => {
      if (cancelled) return
      const done = await check()
      if (done || cancelled) return
      polls.current += 1
      if (polls.current >= POLL_MAX) {
        setView('review')
        return
      }
      setTimeout(tick, POLL_MS)
    }
    void tick()
    return () => {
      cancelled = true
    }
  }, [view, check])

  const pay = async () => {
    setView('opening')
    setMessage('')
    try {
      const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
      const res = await fetch(`/api/cases/${token}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: mobile ? 'h5' : 'web' }),
      })
      const json: unknown = await res.json()
      const rec = typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : {}
      if (res.ok && typeof rec.payUrl === 'string') {
        window.location.href = rec.payUrl
        return
      }
      setMessage(typeof rec.error === 'string' ? rec.error : c.openFail)
      setView('error')
    } catch {
      setMessage(c.netFail)
      setView('error')
    }
  }

  if (view === 'paid') {
    return (
      <div className="rounded-xl border border-[#22c55e]/40 bg-[#22c55e]/10 p-4 text-center">
        <p className="font-medium text-[#22c55e]">{c.paid}</p>
        <p className="mt-1 text-sm text-white/60">{c.paidSub}</p>
      </div>
    )
  }
  if (status === 'waived' || status === 'cancelled') {
    return <p className="text-center text-sm text-white/60">{c.closed}</p>
  }
  if (view === 'checking') {
    return <p className="text-center text-sm text-white/70">{c.checking}</p>
  }
  if (view === 'review') {
    return (
      <div className="rounded-xl border border-white/15 p-4 text-center">
        <p className="font-medium">{c.review}</p>
        <p className="mt-1 text-sm text-white/60">{c.reviewSub}</p>
      </div>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={pay}
        disabled={view === 'opening'}
        className="w-full rounded-xl bg-[#22c55e] px-5 py-3.5 text-base font-semibold text-black transition active:scale-[0.99] disabled:opacity-60"
      >
        {view === 'opening' ? c.opening : `${c.payBtn} HK$${amount.toLocaleString('en-US')}`}
      </button>
      {view === 'error' && <p role="alert" className="mt-3 text-center text-sm text-red-400">{message}</p>}
      <p className="mt-3 text-center text-xs text-white/40">{c.secure}</p>
    </div>
  )
}
