'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { quickActionsForPath, tabGroupForPath } from '@/lib/admin/nav'

const tasks = [
  ['顧客已付款，預約未確認', '先查付款紀錄，核實交易後再處理，避免重複收款。', '/admin/payment-log', 'KPay 扣數 付款失敗'],
  ['網站未能付款', '確認沒有成功扣款，再核對會員身份及建立付款連結。', '/admin/cs/link', '收款 KPay 付款網址'],
  ['核對會員身份', '選擇或建立工單，向登記電郵發送驗證碼。', '/admin/cs/verify', 'OTP 驗證 帳戶'],
  ['顧客找不到預約', '用電話或預約編號查詢預約及付款紀錄。', '/admin/lookup', '查單 訂單'],
  ['改期試算、天氣改期或取消補償', '開啟已確認的預約，選擇「改期費用試算」。天氣改期及取消補償可在同一頁處理。', '/admin/bookings/change', '改時間 更改預約 退款 黑雨 颱風 Credit 補款 差額 寬免'],
  ['新增預約', '選擇會員、日期、房間及時段，再核對預約資料。', '/admin/bookings?new=1', '手動 代客'],
  ['房間暫停使用', '按房間和時段封枱，先查看已有預約。', '/admin/maintenance', '維修 封房'],
  ['收入與收款紀錄不符', '核對收入及付款，再查看相關訂單。', '/admin/revenue-check', '對帳 報表'],
  ['跟進未解決個案', '開啟原工單查看時間線，繼續處理或記錄回覆。', '/admin/cs', '客訴 客務 投訴'],
] as const

function TaskFinder() {
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const results = tasks.filter((task) => term.split(/\s+/).every((word) => task.join(' ').toLowerCase().includes(word)))
  return (
    <details className="admin-card" style={{ marginBottom: 12 }}>
      <summary className="cs-pad" style={{ cursor: 'pointer' }} data-cms-key="admin.tasks.title">按情況搜尋操作</summary>
      <div className="cs-stack cs-pad">
        <input className="ad-input" type="search" aria-label="搜尋常見情況" placeholder="例如：已付款、改期、核對身份" value={query} onChange={(event) => setQuery(event.target.value)} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 10 }}>
          {results.map(([title, hint, href]) => (
            <a key={href} href={href} className="cs-stack admin-card cs-pad" data-cms-key={`admin.tasks.${href.slice(7).replace(/[^a-z0-9]/g, '_')}`}>
              <strong>{title} →</strong><span className="ad-muted">{hint}</span>
            </a>
          ))}
        </div>
        {!results.length ? <p role="status" data-cms-key="admin.tasks.empty">找不到相關情況，請試用「付款」、「預約」或「會員」。</p> : null}
      </div>
    </details>
  )
}

/** Related pages and contextual tasks, shared by the guarded admin shell. */
export default function AdminTabBar({ isSuperAdmin = false }: { isSuperAdmin?: boolean }) {
  const pathname = usePathname() ?? ''
  const hit = tabGroupForPath(pathname)
  const actions = quickActionsForPath(pathname, isSuperAdmin).filter((action) => !hit?.group.tabs.some((tab) => tab.href === action.href))
  return (
    <>
      {hit ? (
        <nav aria-label="相關頁面" className="atb">
          {hit.group.tabs.map((tab) => tab.href.includes('?') ? (
            <a key={tab.href} href={tab.href} className="atb-tab">{tab.label}</a>
          ) : (
            <Link key={tab.href} href={tab.href} className="atb-tab" aria-current={tab.href === hit.active ? 'page' : undefined}>
              {tab.label}
            </Link>
          ))}
        </nav>
      ) : null}
      {actions.length && hit?.group.id !== 'bookings' ? (
        <nav aria-label="快捷操作" className="cs-row" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
          <span className="ad-muted" data-cms-key="admin.quick.label">快捷操作</span>
          {actions.map((action) => (
            <a key={action.href} href={action.href} className="ad-btn cs-sm" data-cms-key={action.cmsKey}>{action.label}</a>
          ))}
        </nav>
      ) : null}
      {pathname !== '/admin/bookings/change' && <TaskFinder key={pathname} />}
    </>
  )
}
