import { getMemberDashboardData } from '@/lib/data/getMemberRedesign'
import { MemberPageClient } from './MemberPageClient'
import { MemberAuthGuard } from './components/MemberAuthGuard'
import { logSiteError } from '@/lib/errors/log'
import PhoneRequiredBanner from './PhoneRequiredBanner'

// ════════════════════════════════════════════════════════════════════════════
// Member Page — Full Rebuild (Mobile-First, Single Scroll)
// Route: /member
// Replaces tab-based navigation with premium single-page experience
// ════════════════════════════════════════════════════════════════════════════

// Force dynamic rendering - this page requires authentication
export const dynamic = 'force-dynamic'

export default async function MemberPage() {
  let data
  let fetchError: Error | null = null

  try {
    // /member never shows the unread count; the action tiles fetch it themselves.
    data = await getMemberDashboardData({ includeUnread: false })
  } catch (err) {
    fetchError = err as Error

    await logSiteError(
      'member-page-data-fetch-error',
      'error',
      'getMemberDashboardData threw an exception',
      {
        error_message: fetchError.message,
        error_stack: fetchError.stack,
      }
    )

    // Show auth guard (will display AuthModal)
    return <MemberAuthGuard />
  }

  if (!data) {
    await logSiteError(
      'member-page-no-data',
      'info',
      'getMemberDashboardData returned null (unauthenticated user)',
      {
        note: 'Showing AuthModal via MemberAuthGuard',
      }
    )

    // Show auth guard (will display AuthModal)
    return <MemberAuthGuard />
  }

  return (
    <>
      <PhoneRequiredBanner />
      <MemberPageClient initialData={data} />
    </>
  )
}
