import PaymentXReturnClient from "@/components/paymentx/PaymentXReturnClient"

type Props = { searchParams: Promise<{ bookingId?: string }> }

// PaymentX (KPay 全托管收銀台) return page. KPay sends the customer back here whether they
// paid, cancelled or just closed the cashier, so this page never guesses: it asks the server,
// which asks KPay.
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const bookingId = typeof searchParams.bookingId === "string" ? searchParams.bookingId : ""
  return <PaymentXReturnClient bookingId={bookingId} />
}
