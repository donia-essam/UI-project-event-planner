// Owner: Nour. Starter version: the full Phase 2 details page gets converted here next.
import { useParams } from 'react-router-dom'
import { useEvents } from '../temp/useEventsStub'
import NotFound from './NotFound'

export default function EventDetail() {
  const { id } = useParams() // the :id part of /events/:id
  const { getEvent } = useEvents()
  const event = getEvent(id)

  // A bad id in the URL shows the same 404 page as an unknown route.
  if (!event) return <NotFound />

  return (
    <article className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <p className="text-xs font-bold uppercase text-brand">{event.category}</p>
      <h1 className="mt-2 font-display text-5xl leading-tight">{event.title}</h1>
      <p className="mt-4">
        {event.date} &middot; {event.start}&ndash;{event.end} &middot; {event.venue}
      </p>
      <p className="mt-6 max-w-2xl">{event.description}</p>
    </article>
  )
}
