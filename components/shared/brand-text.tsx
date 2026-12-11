// "Space Infinity", "Space Eternity" and "Space Pilot" are brand names: always set in Good Times.
const BRAND = /(space ?infinity|space ?eternity|space ?pilot)/gi

export function BrandText({ text }: { text: string }) {
  const parts = text.split(BRAND)
  if (parts.length === 1) return <>{text}</>
  return (
    <>
      {parts.map((part, i) => (i % 2 === 1 ? <span key={i} className="font-gt whitespace-nowrap">{part}</span> : part))}
    </>
  )
}
