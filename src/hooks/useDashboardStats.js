import { useMemo } from 'react'
import { useEvents } from '../context/EventsContext'
import { todayISO } from '../utils/format'
import {
  donutSlices,
  monthlyAttendance,
  monthlySpending,
  savedByCategory,
  totalSpent,
  upcomingBooked,
} from '../utils/dashboardStats'

/**
 * useDashboardStats - derives every number the Dashboard needs from the shared
 * EventsContext (events, saved, attending, purchases). Recomputes only when
 * that shared state changes.
 *
 * @param {number} [year] Year used for the monthly charts (defaults to this year).
 * @returns {{ upcoming: object[], savedCount: number, spent: number,
 *   attendanceByMonth: {month:string,count:number}[],
 *   spendingByMonth: {month:string,amount:number}[],
 *   categorySlices: object[], savedTotal: number, year: number }}
 */
export function useDashboardStats(year = new Date().getFullYear()) {
  const { events, saved, attending, purchases } = useEvents()

  return useMemo(() => {
    const categories = savedByCategory(events, saved)
    return {
      year,
      upcoming: upcomingBooked(events, attending, todayISO()),
      savedCount: saved.length,
      spent: totalSpent(purchases),
      attendanceByMonth: monthlyAttendance(events, attending, year),
      spendingByMonth: monthlySpending(purchases, year),
      categorySlices: donutSlices(categories),
      savedTotal: categories.reduce((sum, category) => sum + category.count, 0),
    }
  }, [events, saved, attending, purchases, year])
}
