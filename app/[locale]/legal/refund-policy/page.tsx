import { redirect } from "next/navigation"

export default async function RefundPolicyPage(
  props: {
    params: Promise<{ locale: string }>
  }
) {
  const params = await props.params;
  // Deep-link to the refund policy tab on the unified legal page.
  redirect(`/${params.locale}/legal?doc=refund_policy`)
}
