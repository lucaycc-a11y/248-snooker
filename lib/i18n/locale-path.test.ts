import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepLocale, localePath } from './locale-path'

afterEach(() => vi.unstubAllGlobals())

describe('locale paths', () => {
  it('prefixes only the non-default languages', () => {
    expect(localePath('en', '/book?x=1')).toBe('/en/book?x=1')
    expect(localePath('zh-HK', '/book')).toBe('/book')
  })

  it('follows the language of the current page', () => {
    vi.stubGlobal('window', { location: { pathname: '/zh-CN/book/confirm' } })
    expect(keepLocale('/book')).toBe('/zh-CN/book')
    vi.stubGlobal('window', { location: { pathname: '/english-lessons' } })
    expect(keepLocale('/book')).toBe('/book')
  })
})
