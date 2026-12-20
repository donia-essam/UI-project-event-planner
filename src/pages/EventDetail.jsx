// Owner: Nour. Converted from phase2-static/src/event-details.html.
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useEvents } from '../context/EventsContext'
import { useRequireLogin } from '../hooks/useRequireLogin'
import StatusMessage from '../components/ui/StatusMessage'
import EventCard from '../components/events/EventCard'
import EventPoster from '../components/events/EventPoster'
import NotFound from './NotFound'
import { STATUS_LABELS, categoryLabel, formatPrice, formatTime, longDate, weekdayName } from '../utils/format'

// Ticket options are worked out from the event's base price.
// Free events have a single "Free entry" option.
function getTicketTiers(event) {
  if (event.price === 0) {
    return [{ id: 'general', label: 'Free entry', note: 'No ticket needed', price: 0, soldOut: false }]
  }
  const soldOut = event.status === 'sold-out'
  return [
    { id: 'general', label: 'General admission', note: soldOut ? 'Sold out' : 'One person', price: event.price, soldOut },
    { id: 'pair', label: 'Ticket for two', note: soldOut ? 'Sold out' : 'Two people, one booking', price: event.price * 2, soldOut },
  ]
}

export default function EventDetail() {
  const { id } = useParams() // the :id part of /events/:id
  const {
    events, loading, error, getEvent,
    saved, attending, itinerary,
    toggleSaved, toggleAttending, addToItinerary, removeFromItinerary,
  } = useEvents()
  const requireLogin = useRequireLogin() // guests -> /login, then back here
  const [tierId, setTierId] = useState('general') // which ticket radio is selected

  // Hooks must run on every render in the same order, so they all come
  // before the early returns below.
  const event = getEvent(id)

  // Three states before we can show the page:
  if (loading) return <StatusMessage type="loading" message="Loading event…" />
  // The Layout already shows the error box with a Retry button. We return
  // nothing here so a failed load isn't mistaken for "event not found".
  if (error) return null
  // A bad id in the URL shows the same 404 page as an unknown route.
  if (!event) return <NotFound />

  const isSaved = itinerary.includes(event.id)
  const isAttending = attending.includes(event.id)

  // Itinerary action: add the event to the itinerary, or take it off again.
  // The saved list is kept in step because the Dashboard counts saved events.
  function handleSave() {
    if (!requireLogin()) return
    if (isSaved) {
      removeFromItinerary(event.id)
      if (saved.includes(event.id)) toggleSaved(event.id)
    } else {
      addToItinerary(event.id)
      if (!saved.includes(event.id)) toggleSaved(event.id)
    }
  }

  function handleAttend() {
    if (!requireLogin()) return
    toggleAttending(event.id)
  }

  const tiers = getTicketTiers(event)
  // The tier from state, or the first one on sale if that id doesn't exist for
  // this event (e.g. "pair" on a free event). null means everything is sold out.
  const selectedTier =
    tiers.find((t) => t.id === tierId && !t.soldOut) || tiers.find((t) => !t.soldOut) || null

  // Other saved/attending events on the same day whose times overlap this one.
  // "HH:MM" strings compare correctly as text, so no Date maths needed.
  const clashes = events.filter(
    (e) =>
      e.id !== event.id &&
      (saved.includes(e.id) || attending.includes(e.id)) &&
      e.date === event.date &&
      e.start < event.end &&
      event.start < e.end,
  )

  // "If you like this": same category, not this event, first 3.
  const related = events.filter((e) => e.category === event.category && e.id !== event.id).slice(0, 3)

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 lg:py-10">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm" role="list">
          <li><Link to="/events" className="font-bold text-brand underline">Explore</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link to={`/events?category=${event.category}`} className="font-bold text-brand underline">{categoryLabel(event.category)}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{event.title}</li>
        </ol>
      </nav>

      {/* DOM order: header, tickets, details. On lg the tickets move into a sticky right column. */}
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-x-14">

        <div className="lg:col-start-1">
          <EventPoster event={event} className="h-64 w-full rounded-2xl sm:h-96" />

          <div className="mt-8 flex flex-wrap gap-2">
            <span className="rounded bg-sand px-3 py-1 text-xs font-bold text-brand">{categoryLabel(event.category).toUpperCase()}</span>
            {event.status && <span className="rounded bg-plum px-3 py-1 text-xs font-bold text-canvas">{STATUS_LABELS[event.status]}</span>}
          </div>
          <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{event.title}</h1>

          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="flex gap-3">
              <svg className="mt-0.5 shrink-0 text-brand" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="1" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
              <div><dt className="text-xs font-bold text-brand">DATE</dt><dd className="mt-1">{longDate(event.date)}</dd></div></div>
            <div className="flex gap-3">
              <svg className="mt-0.5 shrink-0 text-brand" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              <div><dt className="text-xs font-bold text-brand">TIME</dt><dd className="mt-1">{formatTime(event.start)} &ndash; {formatTime(event.end)}</dd></div></div>
            <div className="flex gap-3">
              <svg className="mt-0.5 shrink-0 text-brand" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 2c-4 0-7 3-7 7 0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z" /><circle cx="12" cy="9" r="2.5" /></svg>
              <div><dt className="text-xs font-bold text-brand">VENUE</dt><dd className="mt-1"><a href="#venue" className="underline">{event.venue}</a></dd></div></div>
          </dl>
        </div>

        {/* Tickets + actions */}
        <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1" aria-labelledby="tickets-title">
          <div className="space-y-4 lg:sticky lg:top-6">
            <section className="relative rounded-2xl bg-sand p-6">
              <div className="flex items-center justify-between"><h2 id="tickets-title" className="text-xs font-bold text-brand">TICKETS</h2><span className="text-xs">No. 041</span></div>
              <form className="mt-4">
                <fieldset>
                  <legend className="font-display text-2xl">Pick your spot</legend>
                  <div className="mt-4 space-y-3">
                    {tiers.map((tier) => (
                      <TierOption
                        key={tier.id}
                        tier={tier}
                        checked={selectedTier !== null && selectedTier.id === tier.id}
                        onChange={() => setTierId(tier.id)}
                      />
                    ))}
                  </div>
                </fieldset>

                {/* aria-live so screen readers hear the new total when the tier changes */}
                <p className="mt-4 flex items-center justify-between font-bold" aria-live="polite">
                  <span>Total</span>
                  <span className="font-display text-2xl">{selectedTier ? formatPrice(selectedTier.price) : 'Sold out'}</span>
                </p>

                <div className="relative my-6">
                  <div className="-mx-6 border-t-2 border-dashed border-brand/70" aria-hidden="true"></div>
                  <span className="absolute -left-9 -top-3 h-6 w-6 rounded-full bg-canvas" aria-hidden="true"></span>
                  <span className="absolute -right-9 -top-3 h-6 w-6 rounded-full bg-canvas" aria-hidden="true"></span>
                </div>

                <div className="space-y-3">
                  {/* aria-pressed tells screen readers these are on/off toggle buttons */}
                  <button type="button" onClick={handleSave} aria-pressed={isSaved} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand font-bold text-canvas">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
                    {isSaved ? 'Saved to itinerary' : 'Save to itinerary'}</button>
                  <button type="button" onClick={handleAttend} aria-pressed={isAttending} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border-2 border-brand bg-canvas font-bold text-brand">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
                    {isAttending ? 'Attending' : 'Mark as attending'}</button>
                </div>
                {isSaved && (
                  <p className="mt-4 text-sm"><Link to="/itinerary" className="font-bold text-brand underline">Open your itinerary</Link></p>
                )}
                <p className="mt-4 text-sm">Tickets are sold by the organizer at the venue.</p>
              </form>
            </section>

            <div className="flex gap-3 rounded-2xl border-2 border-brand p-4">
              <svg className="mt-0.5 shrink-0 text-brand" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></svg>
              {clashes.length === 0 ? (
                <p className="text-sm"><span className="font-bold">Fits your plan.</span> Nothing else is saved for {weekdayName(event.date)} at this time, so no clashes.</p>
              ) : (
                <p className="text-sm"><span className="font-bold">Heads up.</span> Overlaps with {clashes.map((e) => e.title).join(', ')}.</p>
              )}
            </div>
          </div>
        </aside>

        <div className="space-y-12 lg:col-start-1">
          <section aria-labelledby="about-title">
            <h2 id="about-title" className="font-display text-3xl">About the event</h2>
            <div className="mt-4 max-w-2xl space-y-4">
              <p>{event.description}</p>
            </div>
          </section>

          {event.schedule.length > 0 && (
            <section aria-labelledby="sched-title">
              <h2 id="sched-title" className="font-display text-3xl">Schedule</h2>
              <ol className="mt-6 border-l-2 border-dashed border-brand/70" role="list">
                {event.schedule.map((item, i) => (
                  // time + label together are unique within one event's schedule
                  <li key={item.time + item.label} className={i < event.schedule.length - 1 ? 'relative pb-6 pl-6' : 'relative pl-6'}>
                    <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-brand" aria-hidden="true"></span>
                    <p className="text-sm font-bold text-brand">{formatTime(item.time)}</p><p className="font-bold">{item.label}</p></li>
                ))}
              </ol>
            </section>
          )}

          <section id="venue" aria-labelledby="venue-title">
            <h2 id="venue-title" className="font-display text-3xl">Venue</h2>
            <div className="mt-6 overflow-hidden rounded-2xl border-2 border-brand">
              <div className="relative">
                {/* Illustrated map from Phase 2; only the venue label changes per event. */}
                <svg className="h-64 w-full sm:h-80" viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice" role="img" aria-labelledby="map-t map-d">
                  <title id="map-t">{`Map of ${event.venue}`}</title>
                  <desc id="map-d">{`Illustrated map showing ${event.venue} at ${event.address}.`}</desc>
                  <rect width="800" height="340" fill="#FFF4EB" />
                  <g fill="#F6E0B6">
                    <rect x="20" y="20" width="140" height="90" rx="6" /><rect x="180" y="20" width="160" height="90" rx="6" /><rect x="360" y="20" width="120" height="90" rx="6" />
                    <rect x="20" y="150" width="140" height="80" rx="6" /><rect x="180" y="150" width="70" height="80" rx="6" /><rect x="270" y="150" width="210" height="80" rx="6" />
                    <rect x="20" y="270" width="230" height="60" rx="6" /><rect x="270" y="270" width="210" height="60" rx="6" />
                  </g>
                  <path d="M600 0c-40 70 30 120-10 190s20 110 0 150h160c10-60-40-100 0-170S700 40 720 0z" fill="#A6BCC9" />
                  <path d="M0 130h560M0 250h560M170 0v340M490 0v340" stroke="#fff" strokeWidth="14" />
                  <path d="M490 130h300" stroke="#3E4B8E" strokeWidth="6" />
                  <text x="640" y="250" fill="#3D1534" fontFamily="DM Sans, sans-serif" fontSize="16" fontWeight="700" letterSpacing="4">NILE</text>
                  <g transform="translate(325 150)">
                    <path d="M0-62c-17 0-30 13-30 30 0 22 30 52 30 52s30-30 30-52c0-17-13-30-30-30z" fill="#3E4B8E" />
                    <circle cy="-32" r="10" fill="#FFF4EB" />
                  </g>
                  <rect x="235" y="178" width="180" height="30" rx="6" fill="#3D1534" />
                  <text x="325" y="198" textAnchor="middle" fill="#FFF4EB" fontFamily="DM Sans, sans-serif" fontSize="14" fontWeight="700">{event.venue}</text>
                </svg>
              </div>
              <div className="flex flex-col gap-4 border-t-2 border-brand p-5 sm:flex-row sm:items-center sm:justify-between">
                <address className="not-italic"><span className="font-bold">{event.venue}</span><br />{event.address}</address>
                <a href={mapsUrl} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center justify-center rounded-lg border-2 border-brand px-5 font-bold text-brand">Get directions<span className="sr-only"> (opens Google Maps)</span></a>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-mist pt-10" aria-labelledby="more-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="more-title" className="font-display text-3xl">If you like this</h2>
            <Link to={`/events?category=${event.category}`} className="font-bold text-brand underline">More {categoryLabel(event.category).toLowerCase()}</Link>
          </div>
          <ul className="-mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0" role="list">
            {related.map((e) => (
              <li key={e.id} className="w-72 shrink-0 snap-start md:w-auto">
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

// One radio row in "Pick your spot". The radio is controlled: the parent's state
// decides `checked`, and onChange asks the parent to update it.
// Sold-out tiers keep the Phase 2 faded, disabled style.
function TierOption({ tier, checked, onChange }) {
  if (tier.soldOut) {
    return (
      <label className="flex items-center gap-3 rounded-lg border-2 border-brand/40 bg-canvas/60 p-3 opacity-80">
        <input type="radio" name="tier" value={tier.id} disabled className="h-5 w-5 accent-brand" />
        <span className="flex-1"><span className="block font-bold line-through">{tier.label}</span><span className="text-sm">{tier.note}</span></span>
        <span className="font-bold line-through">{formatPrice(tier.price)}</span></label>
    )
  }
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-brand bg-white p-3">
      <input type="radio" name="tier" value={tier.id} checked={checked} onChange={onChange} className="h-5 w-5 accent-brand" />
      <span className="flex-1"><span className="block font-bold">{tier.label}</span><span className="text-sm">{tier.note}</span></span>
      <span className="font-bold">{formatPrice(tier.price)}</span></label>
  )
}
