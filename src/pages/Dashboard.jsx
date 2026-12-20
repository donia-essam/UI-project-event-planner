import { Link } from 'react-router-dom'
import StatCard from '../components/ui/StatCard'
import StatusMessage from '../components/ui/StatusMessage'
import LineChart from '../components/charts/LineChart'
import BarChart from '../components/charts/BarChart'
import DonutChart from '../components/charts/DonutChart'
import { useEvents } from '../context/EventsContext'
import { useDashboardStats } from '../hooks/useDashboardStats'
import { shortDate } from '../utils/format'

const cardClass = 'rounded-2xl border-2 border-brand bg-white p-5 dark:bg-slate-900 dark:text-slate-100'

export default function Dashboard() {
  const { loading, error, retryEvents } = useEvents()
  const stats = useDashboardStats()

  if (error) return <StatusMessage error={error} onRetry={retryEvents} />
  if (loading) return <StatusMessage loading label="Loading events…" />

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
        <StatCard label="Upcoming booked" value={stats.upcoming.length} hint="Events you're attending" icon="🎟️" />
        <StatCard label="Saved events" value={stats.savedCount} hint="Events bookmarked for later" icon="♡" />
        <StatCard label="Total spent" value={`$${stats.spent}`} hint="Based on paid events you joined" icon="💳" />
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <article className={cardClass}>
          <h2 className="font-display text-2xl">Events attended by month</h2>
          <p className="mt-1 text-sm opacity-70">Your attending events in {stats.year}.</p>
          <div className="mt-5 overflow-hidden">
            <LineChart data={stats.attendanceByMonth} title="Events attended by month" year={stats.year} />
          </div>
        </article>

        <article className={cardClass}>
          <h2 className="font-display text-2xl">Saved by category</h2>
          <p className="mt-1 text-sm opacity-70">How your saved events are distributed.</p>
          {stats.savedTotal === 0 ? (
            <div className="mt-8 rounded-xl bg-canvas p-6 text-center dark:bg-slate-800">
              <p className="font-bold">No saved events yet</p>
              <p className="mt-1 text-sm opacity-75">Save an event and its category will appear here.</p>
              <Link to="/events" className="mt-3 inline-block font-bold text-brand underline">Find an event</Link>
            </div>
          ) : (
            <DonutChart slices={stats.categorySlices} total={stats.savedTotal} />
          )}
        </article>

        <article className={`${cardClass} lg:col-span-2`}>
          <h2 className="font-display text-2xl">Spending by month</h2>
          <p className="mt-1 text-sm opacity-70">Money spent on paid events in {stats.year}.</p>
          <div className="mt-5 overflow-hidden">
            <BarChart data={stats.spendingByMonth} title="Spending by month" year={stats.year} />
          </div>
        </article>
      </section>

      <section className="mt-10" aria-labelledby="booked-title">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="booked-title" className="font-display text-2xl">Booked and coming up</h2>
            <p className="mt-1 text-sm opacity-70">Your next events, in date order.</p>
          </div>
          <Link to="/itinerary" className="font-bold text-brand underline">View itinerary</Link>
        </div>
        {stats.upcoming.length === 0 ? (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-mist p-8 text-center">
            <p className="font-bold">Nothing booked yet</p>
            <p className="mt-1 text-sm opacity-75">Mark an event as attending to see it here.</p>
            <Link to="/events" className="mt-3 inline-block font-bold text-brand underline">Explore events</Link>
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {stats.upcoming.map((event) => (
              <li key={event.id} className="rounded-xl border-2 border-brand bg-white p-4 dark:bg-slate-900 dark:text-slate-100">
                <Link to={`/events/${event.id}`} className="font-display text-xl font-bold text-brand hover:underline">{event.title}</Link>
                <p className="mt-1 text-sm">{shortDate(event.date)} · {event.start} · {event.city}</p>
                <p className="mt-2 text-sm opacity-75">{event.venue}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
