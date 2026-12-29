import { describe, expect, it } from 'vitest'
import { ADMIN_AREAS, allNavItems, areaForPath, quickActionsForPath, tabGroupForPath } from './nav'

describe('admin contextual actions', () => {
  it('uses existing navigation destinations and keeps super-admin routes hidden', () => {
    const known = new Set(allNavItems().map((item) => item.href.split('?')[0]))
    for (const area of ADMIN_AREAS) {
      for (const action of quickActionsForPath(area.href, true)) {
        expect(known.has(action.href.split('?')[0])).toBe(true)
      }
      expect(quickActionsForPath(area.href, false).every((action) => !action.superAdminOnly)).toBe(true)
    }
    expect(quickActionsForPath('/admin/activity', false).some((a) => a.href === '/admin/team')).toBe(false)
    expect(quickActionsForPath('/admin/activity', true).some((a) => a.href === '/admin/team')).toBe(true)
  })

  it('routes members and payments to focused customer-service tasks', () => {
    expect(quickActionsForPath('/admin/members/example', false).some((a) => a.href === '/admin/cs/verify')).toBe(true)
    expect(quickActionsForPath('/admin/payment-log', false).some((a) => a.href === '/admin/cs/link')).toBe(true)
    expect(areaForPath('/admin/cs/link')).toBe('cs')
    expect(tabGroupForPath('/admin/cs/link')?.active).toBe('/admin/cs/link')
    expect(tabGroupForPath('/admin/cs/verify')?.active).toBe('/admin/cs/verify')
    expect(tabGroupForPath('/admin/bookings/example')?.active).toBe('/admin/bookings')
  })
})
