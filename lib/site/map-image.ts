// The venue maps have text baked in, so each language has its own image.
// 'public' = building level only; 'member' = includes floor/unit.
export function venueMapSrc(locale: string, variant: 'public' | 'member'): string {
  const base = variant === 'public' ? 's8-map-dark-public' : 's8-map-dark'
  const suffix = locale === 'en' ? '-en' : locale === 'zh-CN' ? '-zh-cn' : ''
  return `/images/venue/${base}${suffix}.webp`
}
