import { Link } from '@/i18n/navigation'
import type { GuideCard } from '@/lib/guides/types'

type Props = { card: GuideCard; badge?: string; priority?: boolean }

export default function GuideCardLink({ card, badge, priority = false }: Props) {
  return (
    <Link
      href={`/guides/${card.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] transition-colors hover:border-white/25 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25d366]"
    >
      {card.heroSrc ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={card.heroSrc}
            alt=""
            width={640}
            height={360}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {badge ? (
            <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-[11px] font-bold text-[#9be24a] backdrop-blur">{badge}</span>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-[17px] font-bold leading-snug text-white">{card.title}</h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-white/60">{card.description}</p>
        <span className="mt-auto pt-2 text-xs text-white/45">{card.meta}</span>
      </div>
    </Link>
  )
}
