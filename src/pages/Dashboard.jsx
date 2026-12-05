import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../components/ui/StatCard'
import { useEvents } from '../context/EventsContext'
import { CATEGORIES, categoryLabel, shortDate, todayISO } from '../utils/format'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function Dashboard() {
  const { events, loading, saved, attending, purchases } = useEvents()
  const today = todayISO()
  const currentYear = new Date().getFullYear()

  const upcomingBooked = useMemo(() => events
    .filter((event) => attending.includes(event.id) && event.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date)), [events, attending, today])

  const savedCount = saved.length
  const totalSpent = purchases.reduce((total, purchase) => total + Number(purchase.amount || 0), 0)

  const monthlyCounts = useMemo(() => MONTHS.map((month, index) => {
    const count = events.filter((event) => {
      if (!attending.includes(event.id)) return false
      const date = new Date(`${event.date}T00:00:00`)
      return date.getFullYear() === currentYear && date.getMonth() === index
    }).length
    return { month, count }
  }), [events, attending, currentYear])

  const maxCount = Math.max(1, ...monthlyCounts.map((item) => item.count))
  const linePoints = monthlyCounts.map((item, index) =>
    `${40 + index * (400 / 11)},${190 - (item.count / maxCount) * 160}`,
  ).join(' ')

  const savedByCategory = CATEGORIES.map((category) => ({
    ...category,
    count: events.filter((event) => saved.includes(event.id) && event.category === category.id).length,
  })).filter((category) => category.count > 0)
  const savedTotal = savedByCategory.reduce((total, category) => total + category.count, 0)

  let runningOffset = 0
  const donutSlices = savedByCategory.map((category) => {
    const percentage = savedTotal ? (category.count / savedTotal) * 100 : 0
    const slice = { ...category, percentage, offset: runningOffset }
    runningOffset += percentage
    return slice
  })
  const categoryColors = ['#3E4B8E', '#D28B43', '#2D806D', '#A64C73', '#718A9A']

  if (loading) {
    return <p className="mx-auto max-w-7xl px-4 py-10 sm:px-8" role="status">Loading events…</p>
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-bold uppercase tracking-widest text-brand">Your activity</p>
          <h1 className="mt-2 font-display text-4xl text-plum dark:text-slate-100">Dashboard</h1>
          <p className="mt-2 opacity-75">A quick look at your EventPulse plans.</p>
        </div>
        <Link to="/events" className="rounded-lg bg-brand px-5 py-3 font-bold text-canvas">Explore events</Link>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Your statistics">
        <StatCard label="Upcoming booked" value={upcomingBooked.length} hint="Events you're attending" icon="🎟️" />
        <StatCard label="Saved events" value={savedCount} hint="Events bookmarked for later" icon="♡" />
        <StatCard label="Total spent" value={`$${totalSpent}`} hint="Based on paid events you joined" icon="💳" />
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl border-2 border-brand bg-white p-5 dark:bg-slate-900 dark:text-slate-100">
          <h2 className="font-display text-2xl">Events attended by month</h2>
          <p className="mt-1 text-sm opacity-70">Your attending events in {currentYear}.</p>
          <div className="mt-5 overflow-hidden">
            <svg viewBox="0 0 480 235" className="w-full" role="img" aria-labelledby="line-title line-desc">
              <title id="line-title">Events attended by month</title>
              <desc id="line-desc">The chart shows {monthlyCounts.reduce((sum, item) => sum + item.count, 0)} attending events across the twelve months of {currentYear}.</desc>
              {[30, 70, 110, 150, 190].map((y) => <line key={y} x1="40" y1={y} x2="440" y2={y} stroke="#A6BCC9" strokeDasharray="4 5" />)}
              <polyline points={linePoints} fill="none" stroke="#3E4B8E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              {monthlyCounts.map((item, index) => {
                const x = 40 + index * (400 / 11)
                const y = 190 - (item.count / maxCount) * 160
                return <g key={item.month}><circle cx={x} cy={y} r="4.5" fill="#D28B43" /><text x={x} y="215" textAnchor="middle" fontSize="10" fill="currentColor">{item.month}</text></g>
              })}
            </svg>
          </div>
        </article>

        <article className="rounded-2xl border-2 border-brand bg-white p-5 dark:bg-slate-900 dark:text-slate-100">
          <h2 className="font-display text-2xl">Saved by category</h2>
          <p className="mt-1 text-sm opacity-70">How your saved events are distributed.</p>
          {savedTotal === 0 ? (
            <div className="mt-8 rounded-xl bg-canvas p-6 text-center dark:bg-slate-800">
              <p className="font-bold">No saved events yet</p>
              <p className="mt-1 text-sm opacity-75">Save an event and its category will appear here.</p>
              <Link to="/events" className="mt-3 inline-block font-bold text-brand underline">Find an event</Link>
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
              <svg viewBox="0 0 36 36" className="h-44 w-44 shrink-0 -rotate-90" role="img" aria-labelledby="donut-title donut-desc">
                <title id="donut-title">Saved events by category</title>
                <desc id="donut-desc">A donut chart showing {savedTotal} saved events in {savedByCategory.length} categories.</desc>
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E8E2DC" strokeWidth="5" />
                {donutSlices.map((slice, index) => <circle key={slice.id} cx="18" cy="18" r="15.915" fill="none" stroke={categoryColors[CATEGORIES.findIndex((item) => item.id === slice.id)] || categoryColors[index]} strokeWidth="5" strokeDasharray={`${slice.percentage} ${100 - slice.percentage}`} strokeDashoffset={-slice.offset} />)}
              </svg>
              <ul className="w-full space-y-3">
                {donutSlices.map((slice) => <li key={slice.id} className="flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: categoryColors[CATEGORIES.findIndex((item) => item.id === slice.id)] }} />{categoryLabel(slice.id)}</span><span className="font-bold">{slice.count} ({Math.round(slice.percentage)}%)</span></li>)}
              </ul>
            </div>
          )}
        </article>
      </section>

      <section className="mt-10" aria-labelledby="booked-title">
        <div className="flex items-end justify-between gap-4">
          <div><h2 id="booked-title" className="font-display text-2xl">Booked and coming up</h2><p className="mt-1 text-sm opacity-70">Your next events, in date order.</p></div>
          <Link to="/itinerary" className="font-bold text-brand underline">View itinerary</Link>
        </div>
        {upcomingBooked.length === 0 ? (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-mist p-8 text-center">
            <p className="font-bold">Nothing booked yet</p>
            <p className="mt-1 text-sm opacity-75">Mark an event as attending to see it here.</p>
            <Link to="/events" className="mt-3 inline-block font-bold text-brand underline">Explore events</Link>
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {upcomingBooked.map((event) => <li key={event.id} className="rounded-xl border-2 border-brand bg-white p-4 dark:bg-slate-900 dark:text-slate-100"><Link to={`/events/${event.id}`} className="font-display text-xl font-bold text-brand hover:underline">{event.title}</Link><p className="mt-1 text-sm">{shortDate(event.date)} · {event.start} · {event.city}</p><p className="mt-2 text-sm opacity-75">{event.venue}</p></li>)}
          </ul>
        )}
      </section>
    </div>
  )
}
