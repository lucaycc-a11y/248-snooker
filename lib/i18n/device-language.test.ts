import { describe, it, expect } from 'vitest'
import { deviceLocale } from './device-language'

describe('device language selection', () => {
  it.each([
    ['en-US', 'en'], ['en-GB', 'en'], ['zh-HK', 'zh-HK'],
    ['zh-Hant-TW', 'zh-HK'], ['zh-Hant-CN', 'zh-HK'],
    ['zh-CN', 'zh-CN'], ['zh-Hans', 'zh-CN'], ['zh-SG', 'zh-CN'],
    ['ja-JP', 'zh-HK'], ['fr-FR', 'zh-HK'], ['', 'zh-HK'],
  ])('maps %s to %s', (language, locale) => {
    expect(deviceLocale(language)).toBe(locale)
  })
})
