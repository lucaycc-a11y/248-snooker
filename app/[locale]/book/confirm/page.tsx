import { redirect } from "@/i18n/navigation"

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ bookingId?: string }>
}

// /book/confirm is only a legacy landing spot (the gateway history entry and
// older return URLs point here). It is NOT a payment confirmation page: the
// real one is the ticket screen on /book, which already handles pending,
// confirmed and failed states. Send everyone there immediately so nobody sits
// on an interstitial spinner.
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const bookingId = typeof searchParams.bookingId === "string" ? searchParams.bookingId : ""
  const href = bookingId
    ? `/book?bookingId=${encodeURIComponent(bookingId)}&redirect_status=returned`
    : "/book"
  redirect({ href, locale: params.locale })
}
