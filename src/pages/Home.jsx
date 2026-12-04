// Owner: Nour. Starter version: the full Phase 2 landing page gets converted here next.
import { useEvents } from '../temp/useEventsStub'
import EventCardStub from '../temp/EventCardStub'

export default function Home() {
  const { events } = useEvents()

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
      <p className="text-xs font-bold text-brand">CAIRO &middot; THIS WEEKEND AND BEYOND</p>
      <h1 className="mt-4 font-display text-5xl leading-tight">Find your people. Plan the whole day.</h1>

      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <li key={event.id}>
            <EventCardStub event={event} />
          </li>
        ))}
      </ul>
    </section>
  )
}
