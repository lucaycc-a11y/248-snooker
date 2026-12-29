import { loadPeriods } from '@/lib/booking/server'
import { getTableName } from '@/lib/booking/constants'
import ChangeCalendar from '@/components/admin/ChangeCalendar'

export const dynamic = 'force-dynamic'

export default async function BookingChangePage() {
  const periods = await loadPeriods()
  return <ChangeCalendar periods={periods.map(({ start, end, days }) => ({ start, end, days }))}
    rooms={[getTableName(1, 'zh-HK'), getTableName(2, 'zh-HK')]} />
}
