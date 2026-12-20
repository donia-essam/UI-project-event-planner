import { describe, expect, it } from 'vitest'
import {
  CATEGORIES, categoryLabel, dateParts, formatPrice, formatTime, shortDate, todayISO,
} from '@app/utils/format'

describe('format utils', () => {
  it('formatTime converts 24h to 12h', () => {
    expect(formatTime('20:00')).toBe('8:00 PM')
    expect(formatTime('00:05')).toBe('12:05 AM')
    expect(formatTime('12:30')).toBe('12:30 PM')
  })

  it('formatPrice shows Free for zero', () => {
    expect(formatPrice(0)).toBe('Free')
    expect(formatPrice(18)).toBe('$18')
  })

  it('shortDate and dateParts use the local calendar day', () => {
    expect(shortDate('2026-12-11')).toBe('Fri, Dec 11')
    expect(dateParts('2026-12-11')).toEqual({ weekday: 'FRI', day: '11', month: 'DEC' })
  })

  it('todayISO returns a YYYY-MM-DD string', () => {
    expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('categoryLabel maps known ids and falls back to the id', () => {
    expect(categoryLabel('arts')).toBe('Arts & culture')
    expect(categoryLabel('unknown')).toBe('unknown')
    expect(CATEGORIES).toHaveLength(5)
  })
})
