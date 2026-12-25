import { describe, expect, it, vi } from 'vitest'
import { createAdminPreviewLookup } from './admin-preview-lookup'

describe('optional admin preview lookup', () => {
  it('does not send an admin request for anonymous visitors', async () => {
    const request = vi.fn(async () => true)
    const lookup = createAdminPreviewLookup(request)
    await expect(lookup(null)).resolves.toBe(false)
    expect(request).not.toHaveBeenCalled()
  })

  it('deduplicates concurrent signed-in requests and caches briefly', async () => {
    let time = 0
    const request = vi.fn(async () => true)
    const lookup = createAdminPreviewLookup(request, () => time)
    await expect(Promise.all([lookup('a'), lookup('a'), lookup('a')])).resolves.toEqual([true, true, true])
    await lookup('a')
    expect(request).toHaveBeenCalledTimes(1)
    time = 60_001
    await lookup('a')
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('drops a previous identity and stale response on logout', async () => {
    let resolveRequest: (value: boolean) => void = () => undefined
    const request = vi.fn(() => new Promise<boolean>(resolve => { resolveRequest = resolve }))
    const lookup = createAdminPreviewLookup(request)
    const pending = lookup('admin')
    await Promise.resolve()
    await expect(lookup(null)).resolves.toBe(false)
    resolveRequest(true)
    await expect(pending).resolves.toBe(false)
    await expect(lookup(null)).resolves.toBe(false)
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('checks again for another account and never shares the first result', async () => {
    const request = vi.fn(async () => false).mockResolvedValueOnce(true)
    const lookup = createAdminPreviewLookup(request)
    expect(await lookup('admin')).toBe(true)
    expect(await lookup('member')).toBe(false)
    expect(request).toHaveBeenCalledTimes(2)
  })
})
