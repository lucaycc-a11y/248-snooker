import { redirect } from "next/navigation"

export default async function DeliveryPolicyPage(
  props: {
    params: Promise<{ locale: string }>
  }
) {
  const params = await props.params;
  // Deep-link to the delivery policy tab on the unified legal page.
  redirect(`/${params.locale}/legal?doc=delivery_policy`)
}
