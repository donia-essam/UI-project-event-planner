// Pure helpers that turn the shared EventsContext data into numbers for the
// Dashboard and Profile pages. Keeping them free of React makes them easy to
// unit-test (see /tests/dashboardStats.test.js).
import { CATEGORIES } from './format'

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// One colour per category id, in the same order as CATEGORIES.
export const CATEGORY_COLORS = ['#3E4B8E', '#D28B43', '#2D806D', '#A64C73', '#718A9A']

export function colorForCategory(categoryId) {
  const index = CATEGORIES.findIndex((category) => category.id === categoryId)
  return CATEGORY_COLORS[index >= 0 ? index : 0]
}

// Sum of every purchase amount. Bad or missing amounts count as 0.
export function totalSpent(purchases = []) {
  return purchases.reduce((total, purchase) => total + (Number(purchase.amount) || 0), 0)
}

// Events the user is attending that have not happened yet, soonest first.
export function upcomingBooked(events = [], attending = [], today) {
  return events
    .filter((event) => attending.includes(event.id) && event.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
}

// [{ month: 'Jan', count: 0 }, ...] for the attending events of one year.
export function monthlyAttendance(events = [], attending = [], year) {
  const counts = new Array(12).fill(0)
  for (const event of events) {
    if (!attending.includes(event.id) || !event.date) continue
    const [eventYear, eventMonth] = event.date.split('-').map(Number)
    if (eventYear === year) counts[eventMonth - 1] += 1
  }
  return MONTHS.map((month, index) => ({ month, count: counts[index] }))
}

// Money spent per month of the given year, based on purchase dates.
export function monthlySpending(purchases = [], year) {
  const totals = new Array(12).fill(0)
  for (const purchase of purchases) {
    if (!purchase.date) continue
    const [purchaseYear, purchaseMonth] = purchase.date.split('-').map(Number)
    if (purchaseYear === year) totals[purchaseMonth - 1] += Number(purchase.amount) || 0
  }
  return MONTHS.map((month, index) => ({ month, amount: totals[index] }))
}

// [{ id, label, count }] for saved events, only categories with at least one.
export function savedByCategory(events = [], saved = []) {
  return CATEGORIES.map((category) => ({
    ...category,
    count: events.filter((event) => saved.includes(event.id) && event.category === category.id).length,
  })).filter((category) => category.count > 0)
}

// Adds percentage + running offset so the donut slices can be drawn.
export function donutSlices(categories = []) {
  const total = categories.reduce((sum, category) => sum + category.count, 0)
  let offset = 0
  return categories.map((category) => {
    const percentage = total ? (category.count / total) * 100 : 0
    const slice = { ...category, percentage, offset }
    offset += percentage
    return slice
  })
}
