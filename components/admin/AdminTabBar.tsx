'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { quickActionsForPath, tabGroupForPath } from '@/lib/admin/nav'

/** Related pages and contextual tasks, shared by the guarded admin shell. */
export default function AdminTabBar({ isSuperAdmin = false }: { isSuperAdmin?: boolean }) {
  const pathname = usePathname() ?? ''
  const hit = tabGroupForPath(pathname)
  const actions = quickActionsForPath(pathname, isSuperAdmin)
  return (
    <>
      {hit ? (
        <nav aria-label="相關頁面" className="atb">
          {hit.group.tabs.map((tab) => (
            <Link key={tab.href} href={tab.href} className="atb-tab" aria-current={tab.href === hit.active ? 'page' : undefined}>
              {tab.label}
            </Link>
          ))}
        </nav>
      ) : null}
      {actions.length ? (
        <nav aria-label="快捷操作" className="cs-row" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
          <span className="ad-muted" data-cms-key="admin.quick.label">快捷操作</span>
          {actions.map((action) => (
            <Link key={action.href} href={action.href} className="ad-btn cs-sm" data-cms-key={action.cmsKey}>{action.label}</Link>
          ))}
        </nav>
      ) : null}
    </>
  )
}
