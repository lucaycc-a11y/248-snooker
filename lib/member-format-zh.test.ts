import { describe, expect, it } from 'vitest'
import { formatDayMonth, formatMonth, relativeTime } from './member-format'

// zh-HK numeric dates are day-first ("9/12" is 9 December), which used to swap
// month and day on the points and inbox screens.
describe('member dates in Chinese', () => {
  const date = '2026-12-09T19:00:00+08:00'

  it('keeps month and day the right way round', () => {
    expect(formatDayMonth(date)).toBe('12月9日')
    expect(formatMonth(date)).toBe('2026年12月')
  })

  it('does the same for older inbox items', () => {
    expect(relativeTime(date, new Date('2026-12-11T09:00:00+08:00'))).toBe('12月9日')
  })
})
