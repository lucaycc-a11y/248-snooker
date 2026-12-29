/**
 * Single source of truth for admin navigation.
 *
 * Every mounted admin page is reachable from here with at most two taps
 * (area menu -> page). The earlier "five areas only" rule was replaced on
 * 27 Oct 2026: Luca asked for every page to be pressable from the nav.
 *
 * Not listed on purpose: /admin/ai and /admin/slots (empty placeholder stubs),
 * /admin/login and /admin/accept-invite (outside the guarded shell), and
 * dynamic detail routes (/admin/bookings/[id], /admin/members/[id],
 * /admin/blog/[id]) which are opened from their list pages.
 */

export type AdminAreaId = 'home' | 'today' | 'bookings' | 'members' | 'cs' | 'money' | 'spark' | 'site' | 'system'

export type AdminNavItem = {
  href: string
  label: string
  cmsKey: string
  /** Hidden from the nav when the viewer is not super_admin. */
  superAdminOnly?: boolean
  /** Match the active state against this path instead of `href`. */
  match?: string
  /** One short line shown under the label in the menu. */
  hint?: string
  /** false = reachable from the page's tab bar (and search) but not listed in the menus. */
  menu?: boolean
}

export type AdminArea = {
  id: AdminAreaId
  label: string
  /** Compact label for the phone bottom bar. */
  shortLabel: string
  cmsKey: string
  icon: 'home' | 'today' | 'list' | 'users' | 'support' | 'money' | 'spark' | 'site' | 'shield'
  href: string
  items: AdminNavItem[]
}

export const ADMIN_AREAS: AdminArea[] = [
  {
    id: 'home',
    label: '首頁',
    shortLabel: '首頁',
    cmsKey: 'admin.nav.home',
    icon: 'home',
    href: '/admin',
    items: [{ href: '/admin', label: '首頁', cmsKey: 'admin.nav.home', hint: '總覽、房間時間表與待處理事項' }],
  },
  {
    id: 'today',
    label: '今日營運',
    shortLabel: '今日',
    cmsKey: 'admin.nav.today',
    icon: 'today',
    href: '/admin/today',
    items: [
      { href: '/admin/today', label: '今日', cmsKey: 'admin.nav.today', hint: '今日預約與各房狀態' },
      { href: '/admin/calendar', label: '日曆', cmsKey: 'admin.nav.calendar', hint: '按日期查看預約' },
      { href: '/admin/report', label: '每日報告', cmsKey: 'admin.nav.report', hint: '收入、使用率、付款與預約明細', menu: false },
      { href: '/admin/report/monthly', label: '月報', cmsKey: 'admin.nav.report_monthly', hint: '月度收入、失敗、新會員與 Spark 建議（可存成 PDF）', menu: false },
    ],
  },
  {
    id: 'bookings',
    label: '預約',
    shortLabel: '預約',
    cmsKey: 'admin.nav.bookings',
    icon: 'list',
    href: '/admin/bookings',
    items: [
      { href: '/admin/bookings', label: '預約列表', cmsKey: 'admin.nav.bookings', hint: '搜尋預約、試算改期費用、處理天氣改期或取消預約' },
      { href: '/admin/bookings/change', label: '更改／取消預約', cmsKey: 'admin.nav.booking_change', hint: '選擇原預約及新時段，核對差額或取消預約' },
      { href: '/admin/orders', label: '訂單查詢', cmsKey: 'admin.nav.orders', hint: '以訂單編號查詢', menu: false },
      { href: '/admin/maintenance', label: '封枱', cmsKey: 'admin.nav.maintenance', hint: '暫停個別房間或時段' },
    ],
  },
  {
    id: 'members',
    label: '會員',
    shortLabel: '會員',
    cmsKey: 'admin.nav.members',
    icon: 'users',
    href: '/admin/members',
    items: [
      { href: '/admin/members', label: '會員列表', cmsKey: 'admin.nav.members', hint: '搜尋與管理會員' },
      { href: '/admin/lookup', label: '客戶查詢', cmsKey: 'admin.nav.lookup', hint: '以電話或預約碼查看客人所有預約及付款經過', menu: false },
      {
        href: '/admin/members?tab=flags',
        match: '/admin/members',
        label: '帳戶異常',
        cmsKey: 'admin.nav.member_flags',
        hint: '共用裝置與可疑帳戶',
      },
      { href: '/admin/follow-ups', label: '跟進名單', cmsKey: 'admin.nav.follow_ups', hint: '需要聯絡的會員' },
      { href: '/admin/cases', label: '違規個案', cmsKey: 'admin.nav.cases', hint: '吸煙、損壞、超時等違規：通知、收款、黑名單' },
      { href: '/admin/notifications', label: '通知範本', cmsKey: 'admin.nav.notifications', hint: '訊息與電郵範本' },
    ],
  },
  {
    id: 'cs',
    label: '客務中心',
    shortLabel: '客務',
    cmsKey: 'admin.nav.cs_area',
    icon: 'support',
    href: '/admin/cs',
    items: [
      { href: '/admin/cs', label: '工單流程', cmsKey: 'admin.nav.cs', hint: '收單、核對、Spark 診斷、處理、回覆、結案' },
      { href: '/admin/cs/verify', label: '身份核對', cmsKey: 'admin.nav.cs_verify', hint: '選擇工單及會員，使用電郵驗證碼核對身份' },
      { href: '/admin/cs/link', label: '付款連結', cmsKey: 'admin.nav.cs_link', hint: '核對身份後生成 KPay 付款連結' },
      { href: '/admin/cs/spark', label: 'Spark 問答', cmsKey: 'admin.nav.cs_spark', hint: '直接問 Spark 查 Vercel 日誌、資料庫與付款' },
      { href: '/admin/cs/templates', label: '回覆範本', cmsKey: 'admin.nav.cs_templates', hint: '客務回覆用語，可套用或由 Spark 起草' },
    ],
  },
  {
    id: 'money',
    label: '收入與付款',
    shortLabel: '收入',
    cmsKey: 'admin.nav.money',
    icon: 'money',
    href: '/admin/revenue',
    items: [
      { href: '/admin/revenue', label: '收入報表', cmsKey: 'admin.nav.revenue', hint: '收入、銷售、每日與月報' },
      { href: '/admin/revenue-check', label: '收入核對', cmsKey: 'admin.nav.revenue_check', hint: '核對收入與付款，並可向 AI 查詢', menu: false },
      { href: '/admin/space8', label: 'SPACE8 費用', cmsKey: 'admin.nav.space8', superAdminOnly: true, hint: '開發費用、各人墊付、Claim 扣減與匯出 PDF' },
      { href: '/admin/payment-log', label: '付款與對帳', cmsKey: 'admin.nav.payment_log', hint: '付款監控、核對、訂單與客戶查詢' },
      { href: '/admin/sales-report', label: '銷售報表', cmsKey: 'admin.nav.sales_report', hint: '按期間的銷售明細', menu: false },
    ],
  },
  {
    id: 'spark',
    label: 'Spark',
    shortLabel: 'Spark',
    cmsKey: 'admin.nav.spark',
    icon: 'spark',
    href: '/admin/spark',
    items: [
      { href: '/admin/spark', label: 'Spark 助手', cmsKey: 'admin.nav.spark', hint: '用對話查資料、處理會員與預約' },
      { href: '/admin/spark/log', label: 'Spark 操作紀錄', cmsKey: 'admin.nav.spark_log', hint: '所有由 Spark 提出的更改與結果' },
    ],
  },
  {
    id: 'site',
    label: '網站與推廣',
    shortLabel: '網站',
    cmsKey: 'admin.nav.site',
    icon: 'site',
    href: '/admin/settings',
    items: [
      { href: '/admin/settings', label: '價格與規則', cmsKey: 'admin.nav.settings', hint: '價格、時段與場地規則' },
      { href: '/admin/promos', label: '優惠碼', cmsKey: 'admin.nav.promos', hint: '建立與管理優惠碼' },
      { href: '/admin/email', label: '電郵發送', cmsKey: 'admin.nav.email', hint: '編輯並發送電郵給會員' },
      { href: '/admin/blog', label: '網誌', cmsKey: 'admin.nav.blog', hint: '文章管理' },
      { href: '/admin/media', label: '媒體', cmsKey: 'admin.nav.media', hint: '圖片與檔案' },
      { href: '/admin/ai-settings', label: 'AI 設定', cmsKey: 'admin.nav.ai_settings', hint: '客服 AI 回覆設定' },
      { href: '/admin/site-gate', label: '全站維修', cmsKey: 'admin.nav.site_gate', superAdminOnly: true, hint: '切換維修模式與開放' },
      { href: '/admin/christmas', label: '聖誕預覽', cmsKey: 'admin.nav.christmas', superAdminOnly: true, hint: '選擇可預覽聖誕主題的管理員' },
    ],
  },
  {
    id: 'system',
    label: '系統與權限',
    shortLabel: '系統',
    cmsKey: 'admin.nav.system',
    icon: 'shield',
    href: '/admin/activity',
    items: [
      { href: '/admin/activity', label: '記錄', cmsKey: 'admin.nav.activity', hint: '網站記錄、錯誤、審計與問題回報' },
      { href: '/admin/bug-reports', label: '問題回報', cmsKey: 'admin.nav.bug_reports', hint: '提交的問題與處理進度', menu: false },
      { href: '/admin/team', label: '管理員', cmsKey: 'admin.nav.team', superAdminOnly: true, hint: '邀請與角色' },
      { href: '/admin/payment-system', label: '支付系統', cmsKey: 'admin.nav.payment_system', hint: 'KPay / Stripe / PaymentX 切換與測試' },
      { href: '/admin/hidden-users', label: '隱藏帳戶', cmsKey: 'admin.nav.hidden_users', superAdminOnly: true, hint: '不計入統計的帳戶' },
      { href: '/admin/wallet-beta', label: 'Apple Wallet 測試', cmsKey: 'admin.nav.wallet_beta', superAdminOnly: true, hint: '選擇可使用 Apple Wallet 的會員' },
      { href: '/admin/pilot', label: 'Space Pilot 巡場', cmsKey: 'admin.nav.pilot', hint: '兩間房實時比分、結束比賽、警報' },
      { href: '/admin/versions', label: '版本記錄', cmsKey: 'admin.nav.versions', hint: '各版本新增、更改與移除' },
      { href: '/admin/audit', label: '審計記錄', cmsKey: 'admin.nav.audit', hint: '後台操作記錄', menu: false },
      { href: '/admin/errors', label: '錯誤記錄', cmsKey: 'admin.nav.errors', hint: '系統錯誤與排查', menu: false },
    ],
  },
]

/** Pages that are mounted but intentionally not in the nav (see header note). */
export const ADMIN_UNLISTED_STUBS = [
  '/admin/ai',
  '/admin/slots',
  // Removed from the nav on 27 Oct 2026 at Luca's request; the pages still exist by URL.
  '/admin/door',
  '/admin/door-lock',
  '/admin/lockers',
  '/admin/qr-generator',
  '/admin/uat-access',
  '/admin/dev2',
  '/admin/style-guide',
] as const

/** Flat list of every nav leaf, for the global search and route audits. */
export function allNavItems(): (AdminNavItem & { areaId: AdminAreaId; areaLabel: string })[] {
  return ADMIN_AREAS.flatMap((area) =>
    area.items.map((item) => ({ ...item, areaId: area.id, areaLabel: area.label })),
  )
}

function basePath(item: AdminNavItem): string {
  return (item.match ?? item.href).split('?')[0]
}

function pathMatches(path: string, base: string): boolean {
  if (base === '/admin') return path === '/admin'
  return path === base || path.startsWith(`${base}/`)
}

/** Area a pathname belongs to, used for the active state. */
export function areaForPath(pathname: string): AdminAreaId {
  const path = pathname.replace(/\/$/, '') || '/admin'
  let best: { id: AdminAreaId; len: number } | null = null
  for (const area of ADMIN_AREAS) {
    for (const item of area.items) {
      const base = basePath(item)
      if (pathMatches(path, base) && (!best || base.length > best.len)) {
        best = { id: area.id, len: base.length }
      }
    }
  }
  return best?.id ?? 'home'
}

/** The nav leaf a pathname resolves to (longest matching base wins). */
export function itemForPath(pathname: string): AdminNavItem | null {
  const path = pathname.replace(/\/$/, '') || '/admin'
  let best: AdminNavItem | null = null
  for (const area of ADMIN_AREAS) {
    for (const item of area.items) {
      const base = basePath(item)
      if (pathMatches(path, base) && (!best || base.length > basePath(best).length)) {
        best = item
      }
    }
  }
  return best
}

export function visibleItems(items: AdminNavItem[], isSuperAdmin: boolean): AdminNavItem[] {
  return items.filter((item) => (isSuperAdmin || !item.superAdminOnly) && item.menu !== false)
}

/**
 * Pages that are one thing seen from different angles share a tab bar.
 * Each tab is still its own route, so old links and bookmarks keep working.
 */
export type AdminTabGroup = { id: string; tabs: { href: string; label: string }[] }

export const ADMIN_TAB_GROUPS: AdminTabGroup[] = [
  {
    id: 'today',
    tabs: [
      { href: '/admin/today', label: '今日預約' },
      { href: '/admin/calendar', label: '日曆' },
    ],
  },
  {
    id: 'bookings',
    tabs: [
      { href: '/admin/bookings', label: '預約列表' },
      { href: '/admin/bookings/change', label: '更改／取消預約' },
      { href: '/admin/bookings?new=1', label: '新增預約' },
      { href: '/admin/maintenance', label: '封枱時段' },
    ],
  },
  {
    id: 'members',
    tabs: [
      { href: '/admin/members', label: '會員列表' },
      { href: '/admin/follow-ups', label: '跟進名單' },
      { href: '/admin/cases', label: '違規個案' },
      { href: '/admin/notifications', label: '通知範本' },
    ],
  },
  {
    id: 'cs',
    tabs: [
      { href: '/admin/cs', label: '工單流程' },
      { href: '/admin/cs/verify', label: '身份核對' },
      { href: '/admin/cs/link', label: '付款連結' },
      { href: '/admin/cs/spark', label: 'Spark 問答' },
      { href: '/admin/cs/templates', label: '回覆範本' },
    ],
  },
  {
    id: 'payments',
    tabs: [
      { href: '/admin/payment-log', label: '付款監控' },
      { href: '/admin/revenue-check', label: '收入核對' },
      { href: '/admin/orders', label: '訂單查詢' },
      { href: '/admin/lookup', label: '客戶查詢' },
    ],
  },
  {
    id: 'revenue',
    tabs: [
      { href: '/admin/revenue', label: '收入' },
      { href: '/admin/sales-report', label: '銷售報表' },
      { href: '/admin/report', label: '每日報告' },
      { href: '/admin/report/monthly', label: '月報' },
    ],
  },
  {
    id: 'logs',
    tabs: [
      { href: '/admin/activity', label: '網站記錄' },
      { href: '/admin/errors', label: '錯誤記錄' },
      { href: '/admin/audit', label: '審計記錄' },
      { href: '/admin/bug-reports', label: '問題回報' },
    ],
  },
]

/** Tab group a pathname belongs to, plus the active tab (longest matching href wins). */
export function tabGroupForPath(pathname: string): { group: AdminTabGroup; active: string } | null {
  const path = pathname.replace(/\/$/, '') || '/admin'
  for (const group of ADMIN_TAB_GROUPS) {
    let best: string | null = null
    for (const tab of group.tabs) {
      if ((path === tab.href || path.startsWith(`${tab.href}/`)) && (!best || tab.href.length > best.length)) best = tab.href
    }
    if (best) return { group, active: best }
  }
  return null
}

/** Areas with at least one page the viewer may open. */
export function visibleAreas(isSuperAdmin: boolean): AdminArea[] {
  return ADMIN_AREAS.filter((area) => visibleItems(area.items, isSuperAdmin).length > 0)
}


/** Contextual shortcuts use existing guarded pages rather than duplicating mutations. */
export const ADMIN_QUICK_ACTIONS: Record<AdminAreaId, AdminNavItem[]> = {
  home: [
    { href: '/admin/bookings?new=1', label: '新增預約', cmsKey: 'admin.quick.new_booking' },
    { href: '/admin/lookup', label: '查客戶／訂單', cmsKey: 'admin.quick.lookup' },
    { href: '/admin/cs', label: '工單', cmsKey: 'admin.quick.cases' },
  ],
  today: [
    { href: '/admin/bookings?new=1', label: '新增預約', cmsKey: 'admin.quick.new_booking' },
    { href: '/admin/calendar', label: '查看日曆', cmsKey: 'admin.quick.calendar' },
    { href: '/admin/maintenance', label: '封枱時段', cmsKey: 'admin.quick.maintenance' },
  ],
  bookings: [
    { href: '/admin/bookings?new=1', label: '新增預約', cmsKey: 'admin.quick.new_booking' },
    { href: '/admin/bookings', label: '查詢、改期或取消', cmsKey: 'admin.quick.manage_booking' },
    { href: '/admin/cs/link', label: '生成付款連結', cmsKey: 'admin.quick.payment_link' },
    { href: '/admin/calendar', label: '時段日曆', cmsKey: 'admin.quick.calendar' },
  ],
  members: [
    { href: '/admin/lookup', label: '查客戶紀錄', cmsKey: 'admin.quick.lookup' },
    { href: '/admin/cs/verify', label: '核對會員身份', cmsKey: 'admin.quick.verify' },
    { href: '/admin/members?tab=flags', label: '帳戶異常', cmsKey: 'admin.quick.flags' },
    { href: '/admin/follow-ups', label: '跟進會員', cmsKey: 'admin.quick.follow_ups' },
  ],
  cs: [
    { href: '/admin/cs', label: '所有工單', cmsKey: 'admin.quick.cases' },
    { href: '/admin/lookup', label: '查客戶紀錄', cmsKey: 'admin.quick.lookup' },
    { href: '/admin/bookings', label: '預約處理', cmsKey: 'admin.quick.manage_booking' },
    { href: '/admin/payment-log', label: '核實付款', cmsKey: 'admin.quick.check_payment' },
  ],
  money: [
    { href: '/admin/cs/link', label: '生成付款連結', cmsKey: 'admin.quick.payment_link' },
    { href: '/admin/payment-log', label: '核實付款', cmsKey: 'admin.quick.check_payment' },
    { href: '/admin/revenue-check', label: '收入核對', cmsKey: 'admin.quick.reconcile' },
    { href: '/admin/orders', label: '查詢訂單', cmsKey: 'admin.quick.orders' },
  ],
  spark: [
    { href: '/admin/cs/spark', label: '客務診斷', cmsKey: 'admin.quick.diagnose' },
    { href: '/admin/spark/log', label: '操作紀錄', cmsKey: 'admin.quick.spark_log' },
  ],
  site: [
    { href: '/admin/settings', label: '價格與規則', cmsKey: 'admin.quick.settings' },
    { href: '/admin/promos', label: '優惠碼', cmsKey: 'admin.quick.promos' },
    { href: '/admin/email', label: '發送電郵', cmsKey: 'admin.quick.email' },
  ],
  system: [
    { href: '/admin/errors', label: '檢查錯誤', cmsKey: 'admin.quick.errors' },
    { href: '/admin/audit', label: '操作審計', cmsKey: 'admin.quick.audit' },
    { href: '/admin/pilot', label: 'Space Pilot 巡場', cmsKey: 'admin.quick.pilot' },
    { href: '/admin/team', label: '管理員權限', cmsKey: 'admin.quick.team', superAdminOnly: true },
  ],
}

export function quickActionsForPath(pathname: string, isSuperAdmin: boolean): AdminNavItem[] {
  return ADMIN_QUICK_ACTIONS[areaForPath(pathname)].filter((action) =>
    (isSuperAdmin || !action.superAdminOnly) && action.href !== pathname,
  )
}
