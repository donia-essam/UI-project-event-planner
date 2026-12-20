import { describe, expect, it } from 'vitest'
import {
  colorForCategory, donutSlices, monthlyAttendance, monthlySpending,
  savedByCategory, totalSpent, upcomingBooked,
} from '@app/utils/dashboardStats'

const events = [
  { id: 'a', date: '2026-01-10', category: 'music' },
  { id: 'b', date: '2026-01-20', category: 'tech' },
  { id: 'c', date: '2026-03-05', category: 'music' },
  { id: 'd', date: '2027-01-05', category: 'food' },
]

describe('dashboard statistics', () => {
  it('totalSpent sums amounts and ignores bad values', () => {
    expect(totalSpent([{ amount: 100 }, { amount: '50' }, { amount: 'x' }, {}])).toBe(150)
    expect(totalSpent()).toBe(0)
  })

  it('upcomingBooked keeps future attending events, soonest first', () => {
    const result = upcomingBooked(events, ['d', 'c', 'a'], '2026-02-01')
    expect(result.map((event) => event.id)).toEqual(['c', 'd'])
  })

  it('monthlyAttendance counts per month for one year only', () => {
    const result = monthlyAttendance(events, ['a', 'b', 'c', 'd'], 2026)
    expect(result).toHaveLength(12)
    expect(result[0]).toEqual({ month: 'Jan', count: 2 })
    expect(result[2]).toEqual({ month: 'Mar', count: 1 })
    expect(result.reduce((sum, item) => sum + item.count, 0)).toBe(3)
  })

  it('monthlySpending groups purchases by month', () => {
    const result = monthlySpending([
      { amount: 100, date: '2026-02-03' },
      { amount: 50, date: '2026-02-20' },
      { amount: 70, date: '2025-02-20' },
    ], 2026)
    expect(result[1]).toEqual({ month: 'Feb', amount: 150 })
    expect(result.reduce((sum, item) => sum + item.amount, 0)).toBe(150)
  })

  it('savedByCategory lists only categories that have saved events', () => {
    const result = savedByCategory(events, ['a', 'c', 'b'])
    expect(result.map((item) => [item.id, item.count])).toEqual([['music', 2], ['tech', 1]])
  })

  it('donutSlices builds percentages that add up to 100 with running offsets', () => {
    const slices = donutSlices(savedByCategory(events, ['a', 'c', 'b']))
    expect(slices[0].percentage).toBeCloseTo(66.67, 1)
    expect(slices[1].offset).toBeCloseTo(slices[0].percentage, 5)
    expect(slices.reduce((sum, slice) => sum + slice.percentage, 0)).toBeCloseTo(100, 5)
    expect(donutSlices([])).toEqual([])
  })

  it('colorForCategory returns a stable hex colour', () => {
    expect(colorForCategory('music')).toMatch(/^#[0-9A-F]{6}$/i)
    expect(colorForCategory('music')).not.toBe(colorForCategory('tech'))
  })
})
