// Small helpers that turn raw event fields into the text the pages show.
// Dates are stored as "YYYY-MM-DD" strings and times as "HH:MM" (24h).

// Today as "YYYY-MM-DD" in the user's local time. Same format as event.date,
// so plain string comparison (event.date >= today) works.
export function todayISO() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// new Date("2026-12-11") would be read as UTC midnight and can show the
// previous day in some time zones, so we build a local date instead.
function toDate(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// "2026-12-11" -> { weekday: "FRI", day: "11", month: "DEC" } for the date badges
export function dateParts(iso) {
  const d = toDate(iso)
  return {
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    day: String(d.getDate()),
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
  }
}

// "2026-12-11" -> "Fri, Dec 11"
export function shortDate(iso) {
  return toDate(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

// "2026-12-11" -> "Friday, Dec 11, 2026"
export function longDate(iso) {
  return toDate(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })
}

// "2026-12-11" -> "Friday"
export function weekdayName(iso) {
  return toDate(iso).toLocaleDateString('en-US', { weekday: 'long' })
}

// "20:00" -> "8:00 PM"
export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12 // 0 and 12 both show as 12
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
}

// 0 -> "Free", 18 -> "$18"
export function formatPrice(price) {
  return price === 0 ? 'Free' : `$${price}`
}

// event.status -> badge text (null means no badge)
export const STATUS_LABELS = {
  'selling-fast': 'SELLING FAST',
  'sold-out': 'SOLD OUT',
  free: 'FREE',
}

// The five categories, in the order the site lists them.
export const CATEGORIES = [
  { id: 'music', label: 'Music' },
  { id: 'tech', label: 'Tech' },
  { id: 'sports', label: 'Sports' },
  { id: 'arts', label: 'Arts & culture' },
  { id: 'food', label: 'Food & markets' },
]

// "arts" -> "Arts & culture"
export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id)
  return found ? found.label : id
}
