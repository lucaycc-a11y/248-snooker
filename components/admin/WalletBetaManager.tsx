'use client'

import { useCallback, useEffect, useState } from 'react'
import type { WalletBetaRow } from '@/lib/admin/wallet-beta'

// 系統 → 「Apple Wallet 測試」. Super-admin only to change; mutations go through /api/admin/wallet-beta.

type Hit = { id: string; email: string | null; displayName: string | null; memberCode: string | null }
type ListState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; rows: WalletBetaRow[] }

const labelOf = (u: { email: string | null; displayName: string | null; memberCode: string | null }) =>
  u.displayName ?? u.email ?? u.memberCode ?? '—'

export default function WalletBetaManager({ canManage }: { canManage: boolean }) {
  const [state, setState] = useState<ListState>({ kind: 'loading' })
  const [search, setSearch] = useState('')
  const [hits, setHits] = useState<Hit[]>([])
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [failure, setFailure] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/wallet-beta')
      const json = (await res.json()) as { error?: string; members?: WalletBetaRow[] }
      if (!res.ok || json.error) {
        setState({ kind: 'error', message: json.error ?? '測試名單載入失敗' })
        return
      }
      setState({ kind: 'ready', rows: json.members ?? [] })
    } catch (e) {
      setState({ kind: 'error', message: e instanceof Error ? e.message : '測試名單載入失敗' })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function runSearch() {
    const term = search.trim()
    if (term.length < 2) {
      setHits([])
      return
    }
    setFailure(null)
    try {
      const res = await fetch(`/api/admin/users?search=${encodeURIComponent(term)}&page=1`)
      const json = (await res.json()) as { error?: string; members?: Hit[] }
      if (!res.ok || json.error) {
        setFailure(json.error ?? '搜尋失敗')
        setHits([])
        return
      }
      setHits(json.members ?? [])
    } catch (e) {
      setFailure(e instanceof Error ? e.message : '搜尋失敗')
      setHits([])
    }
  }

  async function mutate(action: 'add' | 'remove', userId: string, okMessage: string) {
    setBusy(true)
    setFailure(null)
    setNotice(null)
    try {
      const res = await fetch('/api/admin/wallet-beta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, userId }),
      })
      const json = (await res.json()) as { error?: string }
      if (!res.ok || json.error) {
        setFailure(json.error ?? '操作失敗')
        return
      }
      setNotice(okMessage)
      if (action === 'add') {
        setHits([])
        setSearch('')
      }
      await load()
    } catch (e) {
      setFailure(e instanceof Error ? e.message : '操作失敗')
    } finally {
      setBusy(false)
    }
  }

  const inList = new Set(state.kind === 'ready' ? state.rows.map((r) => r.userId) : [])

  return (
    <div className="flex flex-col gap-6">
      {(failure || notice) && (
        <div
          role={failure ? 'alert' : 'status'}
          className="rounded-xl px-4 py-3 text-sm"
          style={{
            border: `1px solid ${failure ? 'var(--admin-danger)' : 'var(--admin-brand)'}`,
            color: failure ? 'var(--admin-danger)' : 'var(--admin-brand)',
          }}
        >
          {failure ?? notice}
        </div>
      )}

      {canManage ? (
        <section className="flex flex-col gap-3 rounded-2xl p-4" style={{ border: '1px solid var(--admin-border)' }}>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--admin-text-primary)' }} data-cms-key="admin.wallet_beta.add_title">
            加入測試名單
          </h2>
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              void runSearch()
            }}
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋姓名、電郵、電話或會員編號"
              className="min-h-11 flex-1 rounded-xl px-3 text-sm"
              style={{ border: '1px solid var(--admin-border)', background: 'transparent', color: 'var(--admin-text-primary)' }}
            />
            <button
              type="submit"
              className="min-h-11 rounded-xl px-4 text-sm font-semibold"
              style={{ border: '1px solid var(--admin-border)', color: 'var(--admin-text-primary)' }}
              data-cms-key="admin.wallet_beta.search"
            >
              搜尋
            </button>
          </form>
          {hits.length > 0 && (
            <ul className="flex flex-col gap-2">
              {hits.map((h) => (
                <li key={h.id} className="flex items-center justify-between gap-3 text-sm" style={{ color: 'var(--admin-text-primary)' }}>
                  <span>
                    {labelOf(h)}
                    <span style={{ color: 'var(--admin-text-tertiary)' }}> · {h.email ?? '—'} · {h.memberCode ?? '—'}</span>
                  </span>
                  <button
                    type="button"
                    disabled={busy || inList.has(h.id)}
                    onClick={() => void mutate('add', h.id, '已加入測試名單')}
                    className="min-h-11 rounded-xl px-4 text-sm font-semibold disabled:opacity-50"
                    style={{ border: '1px solid var(--admin-brand)', color: 'var(--admin-brand)' }}
                  >
                    {inList.has(h.id) ? '已在名單' : '加入'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <p className="text-sm" style={{ color: 'var(--admin-text-tertiary)' }} data-cms-key="admin.wallet_beta.read_only">
          只有超級管理員可以更改測試名單。
        </p>
      )}

      <section className="flex flex-col gap-3 rounded-2xl p-4" style={{ border: '1px solid var(--admin-border)' }}>
        <h2 className="text-sm font-semibold" style={{ color: 'var(--admin-text-primary)' }} data-cms-key="admin.wallet_beta.list_title">
          測試名單
        </h2>
        {state.kind === 'loading' && <p className="text-sm" style={{ color: 'var(--admin-text-tertiary)' }}>載入中…</p>}
        {state.kind === 'error' && <p role="alert" className="text-sm" style={{ color: 'var(--admin-danger)' }}>{state.message}</p>}
        {state.kind === 'ready' && state.rows.length === 0 && (
          <p className="text-sm" style={{ color: 'var(--admin-text-tertiary)' }} data-cms-key="admin.wallet_beta.empty">
            名單仍然係空，只有超級管理員可以用。
          </p>
        )}
        {state.kind === 'ready' && state.rows.length > 0 && (
          <ul className="flex flex-col gap-2">
            {state.rows.map((r) => (
              <li key={r.userId} className="flex items-center justify-between gap-3 text-sm" style={{ color: 'var(--admin-text-primary)' }}>
                <span>
                  {labelOf(r)}
                  <span style={{ color: 'var(--admin-text-tertiary)' }}> · {r.email ?? '—'} · {r.memberCode ?? '—'}</span>
                </span>
                {canManage && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void mutate('remove', r.userId, '已移出測試名單')}
                    className="min-h-11 rounded-xl px-4 text-sm font-semibold disabled:opacity-50"
                    style={{ border: '1px solid var(--admin-danger)', color: 'var(--admin-danger)' }}
                  >
                    移除
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
