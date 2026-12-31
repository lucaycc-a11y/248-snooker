import { describe, expect, it } from 'vitest'
import { safeEqual } from './safe-equal'

describe('safeEqual', () => {
  it('matches only identical non-empty strings', () => {
    expect(safeEqual('abc', 'abc')).toBe(true)
    expect(safeEqual('abc', 'abd')).toBe(false)
    expect(safeEqual('abc', 'abcd')).toBe(false)
    expect(safeEqual('', '')).toBe(false)
    expect(safeEqual(undefined, 'x')).toBe(false)
    expect(safeEqual('x', null)).toBe(false)
  })
})
