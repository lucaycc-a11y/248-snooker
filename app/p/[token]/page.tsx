'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useCookieLocale, type Copy } from '@/lib/i18n/client-locale'


type PKey = 'gone' | 'loadFail' | 'expire' | 'download' | 'expireShort' | 'downloadVideo' | 'videoPending' | 'shareIg' | 'shareVideoIg' | 'igCopied' | 'tabPhoto' | 'tabVideo' | 'copyCaption' | 'copied' | 'saveHint'
const COPY: Copy<PKey> = {
  'zh-HK': { gone: '呢張相已經過期或唔存在。', loadFail: '暫時載入唔到，請稍後再試。', expire: '相片分享 24 小時後會自動刪除。', download: '下載相片', downloadVideo: '下載短片', shareIg: '分享相片到 Instagram', shareVideoIg: '分享短片到 Instagram', igCopied: '已複製文字，請在 Instagram 貼上並標註 @space8.com.hk', videoPending: '短片處理中，稍後會自動出現…', tabPhoto: '相片', tabVideo: '短片', copyCaption: '複製標註文字', copied: '已複製', saveHint: '長按相片或按下載，即可儲存到相簿。', expireShort: '相片 24 小時後自動刪除。' },
  'zh-CN': { gone: '这张照片已过期或不存在。', loadFail: '暂时无法加载，请稍后再试。', expire: '照片分享 24 小时后会自动删除。', download: '下载照片', downloadVideo: '下载短片', shareIg: '分享照片到 Instagram', shareVideoIg: '分享短片到 Instagram', igCopied: '已复制文字，请在 Instagram 粘贴并标注 @space8.com.hk', videoPending: '短片处理中，稍后会自动出现…', tabPhoto: '照片', tabVideo: '短片', copyCaption: '复制标注文字', copied: '已复制', saveHint: '长按照片或点下载，即可保存到相册。', expireShort: '照片 24 小时后自动删除。' },
  en: { gone: 'This photo has expired or does not exist.', loadFail: "Couldn't load right now. Please try again shortly.", expire: 'Shared photos are deleted automatically after 24 hours.', download: 'Download photo', downloadVideo: 'Download video', shareIg: 'Share photo to Instagram', shareVideoIg: 'Share video to Instagram', igCopied: 'Caption copied — paste it in Instagram and tag @space8.com.hk', videoPending: 'Video is being prepared and will appear shortly…', tabPhoto: 'Photo', tabVideo: 'Video', copyCaption: 'Copy tag text', copied: 'Copied', saveHint: 'Press and hold the photo or tap Download to save it.', expireShort: 'Photos are deleted automatically after 24 hours.' },
}
const IG_HANDLE = '@space8.com.hk'
const IG_CAPTION = `${IG_HANDLE} #SPACE8 #SpacePilot #SanPoKong`
const IG_URL = 'https://www.instagram.com/space8.com.hk/'

type Shared = { imageUrl: string; downloadUrl: string; expiresAt: string; videoUrl: string | null; videoDownloadUrl: string | null }
type State = { kind: 'loading' } | { kind: 'ready'; photo: Shared } | { kind: 'gone' } | { kind: 'error' }

function parse(value: unknown): Shared | null {
  if (typeof value !== 'object' || value === null) return null
  const v = value as Record<string, unknown>
  if (typeof v.image_url !== 'string' || typeof v.download_url !== 'string') return null
  return {
    imageUrl: v.image_url,
    downloadUrl: v.download_url,
    expiresAt: typeof v.expires_at === 'string' ? v.expires_at : '',
    videoUrl: typeof v.video_url === 'string' && v.video_url ? v.video_url : null,
    videoDownloadUrl: typeof v.video_download_url === 'string' && v.video_download_url ? v.video_download_url : null,
  }
}

const IG_BUTTON: React.CSSProperties = {
  minHeight: 52, padding: '0 32px', borderRadius: 16, border: 'none', fontWeight: 700, fontSize: 15, color: '#fff', cursor: 'pointer',
  background: 'linear-gradient(45deg,#f9a03c,#e1306c,#833ab4)',
}

/** Phone page behind the Space Pilot share QR: shows one photo and lets the guest save it. */
export default function SharedPhotoPage() {
  const c = COPY[useCookieLocale()]
  const params = useParams<{ token: string }>()
  const token = typeof params?.token === 'string' ? params.token : ''
  const [state, setState] = useState<State>({ kind: 'loading' })

  useEffect(() => {
    if (!/^[0-9a-f]{64}$/i.test(token)) {
      setState({ kind: 'gone' })
      return
    }
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
    let cancelled = false
    fetch(`${base}/functions/v1/pilot-photo?t=${token}`, { cache: 'no-store' })
      .then(async (res) => {
        if (cancelled) return
        if (res.status === 404 || res.status === 410) return setState({ kind: 'gone' })
        const photo = res.ok ? parse(await res.json().catch(() => null)) : null
        setState(photo ? { kind: 'ready', photo } : { kind: 'error' })
      })
      .catch(() => {
        if (!cancelled) setState({ kind: 'error' })
      })
    return () => {
      cancelled = true
    }
  }, [token])

  // The booth uploads the short video a little after the photo: keep checking for ~90 s.
  const hasPhoto = state.kind === 'ready'
  const hasVideo = state.kind === 'ready' && state.photo.videoUrl !== null
  useEffect(() => {
    if (!hasPhoto || hasVideo) return
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
    let tries = 0
    const timer = setInterval(() => {
      tries += 1
      if (tries > 18) return clearInterval(timer)
      fetch(`${base}/functions/v1/pilot-photo?t=${token}`, { cache: 'no-store' })
        .then(async (res) => (res.ok ? parse(await res.json().catch(() => null)) : null))
        .then((photo) => {
          if (photo?.videoUrl) {
            setState({ kind: 'ready', photo })
            clearInterval(timer)
          }
        })
        .catch(() => undefined)
    }, 5000)
    return () => clearInterval(timer)
  }, [hasPhoto, hasVideo, token])

  const [notice, setNotice] = useState('')
  const [media, setMedia] = useState<'photo' | 'video'>('photo')

  /** One tap: the phone's share sheet with the file and the tag text (Instagram is in that sheet). Otherwise save the file, copy the text and open Instagram. */
  async function shareToInstagram(url: string, name: string, type: string) {
    try {
      const res = await fetch(url)
      const blob = await res.blob()
      const file = new File([blob], name, { type: blob.type || type })
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: IG_CAPTION, title: 'SPACE 8' })
        return
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
    try { await navigator.clipboard.writeText(IG_CAPTION) } catch { /* the caption is also shown on the page */ }
    setNotice(c.igCopied)
    window.open(url, '_blank', 'noopener')
    setTimeout(() => window.open(IG_URL, '_blank', 'noopener'), 600)
  }

  /** Saves the file straight from this page: no redirect, no new tab. */
  async function downloadFile(url: string, name: string) {
    const save = (href: string) => {
      const a = document.createElement('a')
      a.href = href
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
    }
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error('download failed')
      const blobUrl = URL.createObjectURL(await res.blob())
      save(blobUrl)
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
    } catch {
      save(url)
    }
  }

  const wrap: React.CSSProperties = {
    minHeight: '100dvh', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: 20, padding: 24, textAlign: 'center',
    fontFamily: "'Good Times', 'Noto Sans TC', system-ui, sans-serif",
  }

  if (state.kind === 'loading') return <main style={wrap}>…</main>
  if (state.kind !== 'ready') {
    return (
      <main style={wrap}>
        <p style={{ fontSize: 18, margin: 0 }}>
          {state.kind === 'gone' ? c.gone : c.loadFail}
        </p>
        <p style={{ fontSize: 13, margin: 0, opacity: 0.6 }}>{c.expire}</p>
      </main>
    )
  }
  const photo = state.photo
  const showVideo = media === 'video' && photo.videoUrl !== null
  const ACCENT = '#9be24a'
  const GREEN = '#5db400'
  const glass: React.CSSProperties = { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 20 }
  const action: React.CSSProperties = {
    ...glass, minHeight: 50, padding: '0 18px', flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', fontFamily: 'inherit', fontWeight: 600, fontSize: 14, borderRadius: 14, cursor: 'pointer',
  }
  return (
    <main style={{
      minHeight: '100dvh', color: '#fff', fontFamily: "'Good Times', 'Noto Sans TC', system-ui, sans-serif", textAlign: 'center',
      padding: '28px 20px 44px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18,
      background: 'radial-gradient(120% 70% at 50% 0%, #15240b 0%, #0b0e10 55%, #000 100%)',
    }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logos/logo-white-horizontal.svg" alt="SPACE 8" style={{ height: 30, width: 'auto' }} />
      <span style={{ padding: '6px 14px', borderRadius: 999, border: `1px solid ${ACCENT}`, color: ACCENT, background: 'rgba(155,226,74,0.08)', fontSize: 12, letterSpacing: 1 }}>
        {IG_HANDLE} · SPACE 8 · SAN PO KONG
      </span>

      {photo.videoUrl ? (
        <div role="tablist" style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 14, background: 'rgba(20,24,32,0.97)', border: '1px solid rgba(255,255,255,0.10)', width: '100%', maxWidth: 400 }}>
          {([['photo', c.tabPhoto], ['video', c.tabVideo]] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={media === id}
              onClick={() => setMedia(id)}
              style={{ flex: 1, minHeight: 40, borderRadius: 10, border: 'none', fontFamily: 'inherit', fontSize: 14, fontWeight: media === id ? 700 : 500, color: media === id ? '#fff' : 'rgba(255,255,255,0.6)', background: media === id ? 'rgba(255,255,255,0.14)' : 'transparent', cursor: 'pointer' }}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      <div style={{ ...glass, width: '100%', maxWidth: 400, padding: 10, boxShadow: '0 18px 40px rgba(0,0,0,0.55)' }}>
        {showVideo ? (
          <video src={photo.videoUrl ?? undefined} controls playsInline loop muted autoPlay preload="metadata" style={{ display: 'block', width: '100%', maxHeight: '64dvh', objectFit: 'contain', background: '#000', borderRadius: 14 }} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.imageUrl} alt="SPACE 8 photo" style={{ display: 'block', width: '100%', maxHeight: '64dvh', objectFit: 'contain', background: '#000', borderRadius: 14 }} />
        )}
        <p style={{ margin: '12px 4px 4px', fontSize: 11, letterSpacing: 1, color: 'rgba(255,255,255,0.6)' }}>{IG_CAPTION}</p>
      </div>
      {!photo.videoUrl ? <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{c.videoPending}</span> : null}

      <div style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button
          type="button"
          onClick={() => void (showVideo
            ? shareToInstagram(photo.videoUrl ?? '', 'space8.mp4', 'video/mp4')
            : shareToInstagram(photo.imageUrl, 'space8.jpg', 'image/jpeg'))}
          style={{ ...action, flex: 'none', width: '100%', minHeight: 56, fontSize: 15, fontWeight: 700, background: GREEN, border: 'none' }}
        >
          {showVideo ? c.shareVideoIg : c.shareIg}
        </button>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="button"
            onClick={() => void (showVideo
              ? downloadFile(photo.videoDownloadUrl ?? photo.videoUrl ?? '', 'space8.mp4')
              : downloadFile(photo.downloadUrl, 'space8.jpg'))}
            style={action}
          >
            {showVideo ? c.downloadVideo : c.download}
          </button>
          <button
            type="button"
            onClick={async () => {
              try { await navigator.clipboard.writeText(IG_CAPTION) } catch { /* shown on the page as well */ }
              setNotice(c.copied)
              setTimeout(() => setNotice(''), 2000)
            }}
            style={action}
          >
            {notice === c.copied ? c.copied : c.copyCaption}
          </button>
        </div>
        {notice && notice !== c.copied ? <p style={{ fontSize: 13, margin: 0, color: 'rgba(255,255,255,0.8)' }}>{notice}</p> : null}
      </div>

      <p style={{ margin: 0, maxWidth: 340, fontSize: 11, lineHeight: 1.6, color: 'rgba(255,255,255,0.5)' }}>{c.saveHint} {c.expireShort}</p>
    </main>
  )
}
