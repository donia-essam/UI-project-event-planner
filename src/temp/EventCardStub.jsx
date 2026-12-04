// TEMPORARY: replace with the teammate's real version, then delete this file.
import { Link } from 'react-router-dom'

export default function EventCardStub({ event }) {
  return (
    <article className="rounded-2xl border-2 border-brand p-5">
      <p className="text-xs font-bold text-brand">
        {event.date} · {event.start}
      </p>
      <h3 className="mt-2 font-display text-xl">
        <Link to={`/events/${event.id}`} className="hover:underline">
          {event.title}
        </Link>
      </h3>
      <p className="mt-1 text-sm">{event.venue}</p>
      <p className="mt-3 text-sm font-bold text-brand">
        {event.price === 0 ? 'Free' : `From ${event.price}`}
      </p>
    </article>
  )
}
