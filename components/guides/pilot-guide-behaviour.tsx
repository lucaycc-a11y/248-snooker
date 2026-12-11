'use client'

import { useEffect } from 'react'

/** Contents bar (arrows, current section) and tap-to-zoom for the Space Pilot guide. */
export function PilotGuideBehaviour({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId)
    if (!root) return
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('.toc a'))
    const sections = Array.from(root.querySelectorAll<HTMLElement>('.sec'))
    const wrap = root.querySelector<HTMLElement>('.toc-sc')
    const list = wrap?.querySelector<HTMLOListElement>('ol') ?? null
    const left = root.querySelector<HTMLButtonElement>('.tb-l')
    const right = root.querySelector<HTMLButtonElement>('.tb-r')
    const box = root.querySelector<HTMLElement>('.lb')
    const boxImage = box?.querySelector('img') ?? null
    const done = new AbortController()
    const options = { signal: done.signal, passive: true } as const
    let current = ''

    const edges = () => {
      if (!wrap || !list || !list.clientWidth) return
      const atStart = list.scrollLeft <= 2
      const atEnd = list.scrollLeft >= list.scrollWidth - list.clientWidth - 2
      wrap.classList.toggle('at-start', atStart)
      wrap.classList.toggle('at-end', atEnd)
      if (left) left.disabled = atStart
      if (right) right.disabled = atEnd
    }
    const mark = () => {
      let index = 0
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top <= window.innerHeight * 0.3) index = i
      })
      const id = sections[index]?.id
      if (!id || id === current) return
      current = id
      links.forEach((a) => {
        const on = a.getAttribute('href') === `#${id}`
        a.classList.toggle('act', on)
        const item = a.parentElement
        if (on && item && list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: item.offsetLeft - 16, behavior: 'smooth' })
      })
    }
    const step = (direction: number) => list?.scrollBy({ left: direction * list.clientWidth * 0.75, behavior: 'smooth' })

    list?.addEventListener('scroll', edges, options)
    left?.addEventListener('click', () => step(-1), options)
    right?.addEventListener('click', () => step(1), options)
    window.addEventListener('scroll', mark, options)
    window.addEventListener('resize', edges, options)
    root.addEventListener('click', (event) => {
      const target = event.target
      if (!box || !boxImage || !(target instanceof HTMLElement)) return
      if (box.contains(target)) return box.classList.remove('on')
      if (target instanceof HTMLImageElement && target.closest('.dev, .web')) {
        boxImage.src = target.src
        boxImage.alt = target.alt
        box.classList.add('on')
      }
    }, { signal: done.signal })
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') box?.classList.remove('on')
    }, { signal: done.signal })
    edges()
    mark()
    return () => done.abort()
  }, [rootId])

  return null
}
