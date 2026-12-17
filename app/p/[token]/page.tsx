'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useCookieLocale, type Copy } from '@/lib/i18n/client-locale'


type PKey = 'gone' | 'loadFail' | 'expire' | 'download' | 'expireShort' | 'downloadVideo' | 'videoPending' | 'shareIg' | 'shareVideoIg' | 'igCopied'
const COPY: Copy<PKey> = {
  'zh-HK': { gone: '呢張相已經過期或唔存在。', loadFail: '暫時載入唔到，請稍後再試。', expire: '相片分享 24 小時後會自動刪除。', download: '下載相片', downloadVideo: '下載短片', shareIg: '分享相片到 Instagram', shareVideoIg: '分享短片到 Instagram', igCopied: '已複製文字，請在 Instagram 貼上並標註 @space8.com.hk', videoPending: '短片處理中，稍後會自動出現…', expireShort: '相片 24 小時後自動刪除。' },
  'zh-CN': { gone: '这张照片已过期或不存在。', loadFail: '暂时无法加载，请稍后再试。', expire: '照片分享 24 小时后会自动删除。', download: '下载照片', downloadVideo: '下载短片', shareIg: '分享照片到 Instagram', shareVideoIg: '分享短片到 Instagram', igCopied: '已复制文字，请在 Instagram 粘贴并标注 @space8.com.hk', videoPending: '短片处理中，稍后会自动出现…', expireShort: '照片 24 小时后自动删除。' },
  en: { gone: 'This photo has expired or does not exist.', loadFail: "Couldn't load right now. Please try again shortly.", expire: 'Shared photos are deleted automatically after 24 hours.', download: 'Download photo', downloadVideo: 'Download video', shareIg: 'Share photo to Instagram', shareVideoIg: 'Share video to Instagram', igCopied: 'Caption copied — paste it in Instagram and tag @space8.com.hk', videoPending: 'Video is being prepared and will appear shortly…', expireShort: 'Photos are deleted automatically after 24 hours.' },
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
  return (
    <main style={wrap}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logos/logo-white-horizontal.svg" alt="SPACE 8" style={{ height: 34, width: 'auto' }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={state.photo.imageUrl} alt="Space8 photo" style={{ maxWidth: '100%', maxHeight: '70dvh', borderRadius: 20 }} />
      {state.photo.videoUrl ? (
        <>
          <video src={state.photo.videoUrl} controls playsInline loop muted autoPlay preload="metadata" style={{ maxWidth: '100%', maxHeight: '70dvh', borderRadius: 20, background: '#111' }} />
          {state.photo.videoDownloadUrl ? (
            <a
              href={state.photo.videoDownloadUrl}
              style={{ minHeight: 52, padding: '0 32px', display: 'inline-flex', alignItems: 'center', borderRadius: 16, background: '#fff', color: '#000', fontWeight: 700, textDecoration: 'none' }}
            >
              {c.downloadVideo}
            </a>
          ) : null}
        </>
      ) : (
        <p style={{ fontSize: 12, margin: 0, opacity: 0.6 }}>{c.videoPending}</p>
      )}
      {state.photo.videoUrl ? (
        <button type="button" onClick={() => void shareToInstagram(state.photo.videoUrl ?? '', 'space8.mp4', 'video/mp4')} style={IG_BUTTON}>
          {c.shareVideoIg}
        </button>
      ) : null}
      <button type="button" onClick={() => void shareToInstagram(state.photo.imageUrl, 'space8.jpg', 'image/jpeg')} style={IG_BUTTON}>
        {c.shareIg}
      </button>
      {notice ? <p style={{ fontSize: 13, margin: 0 }}>{notice}</p> : null}
      <p style={{ fontSize: 13, margin: 0, opacity: 0.8 }}>{IG_CAPTION}</p>
      <a
        href={state.photo.downloadUrl}
        style={{ minHeight: 52, padding: '0 32px', display: 'inline-flex', alignItems: 'center', borderRadius: 16, background: '#fff', color: '#000', fontWeight: 700, textDecoration: 'none' }}
      >
        {c.download}
      </a>
      <p style={{ fontSize: 12, margin: 0, opacity: 0.6 }}>{c.expireShort}</p>
    </main>
  )
}
