// Owner: Nour. Converted from phase2-static/src/index.html (main content only;
// the navbar and footer come from Layout).
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useEvents } from '../context/EventsContext'
import { useRequireLogin } from '../hooks/useRequireLogin'
import EventPoster from '../components/events/EventPoster'
import StatusMessage from '../components/ui/StatusMessage'
import { CATEGORIES, STATUS_LABELS, categoryLabel, dateParts, formatPrice, formatTime, shortDate, todayISO } from '../utils/format'

// One icon per category id. Kept here because only the home page shows them.
const CATEGORY_ICONS = {
  music: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>,
  tech: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1" /><path d="M8 20h8M12 16v4" /></svg>,
  sports: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3.5 9h17M3.5 15h17M12 3c-3 3-3 15 0 18M12 3c3 3 3 15 0 18" /></svg>,
  arts: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" /></svg>,
  food: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 3v8a3 3 0 0 0 6 0V3M8 3v18M17 21V3c-2 1-3 4-3 8h3" /></svg>,
}

export default function Home() {
  // Events come from the shared EventsContext, which loads them from Donia's mock API.
  const { events, loading, error, retryEvents, saved, itinerary, toggleSaved, addToItinerary, removeFromItinerary } = useEvents()
  const requireLogin = useRequireLogin()
  const navigate = useNavigate()

  // Controlled search inputs: React state is the single source of truth.
  const [q, setQ] = useState('')
  const [city, setCity] = useState('Cairo')

  function handleSearch(e) {
    e.preventDefault() // stop the browser from reloading the page
    navigate(`/events?q=${encodeURIComponent(q.trim())}&city=${encodeURIComponent(city)}`)
  }

  // Upcoming events, soonest first. filter() returns a new array, so sort()
  // doesn't change the original events list.
  const today = todayISO()
  const upcoming = events
    .filter((e) => e.date >= today)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
  const featured = upcoming[0]            // hero ticket + big card
  const shortlist = upcoming.slice(1, 4)  // the next three

  const freeCount = events.filter((e) => e.price === 0).length

  // Itinerary action: adds the event to (or removes it from) the itinerary.
  // The saved list is kept in step because the Dashboard counts saved events.
  // Guests are sent to login first (see useRequireLogin).
  function handleSave(id) {
    if (!requireLogin()) return
    if (itinerary.includes(id)) {
      removeFromItinerary(id)
      if (saved.includes(id)) toggleSaved(id)
    } else {
      addToItinerary(id)
      if (!saved.includes(id)) toggleSaved(id)
    }
  }

  return (
    <>
      {/* Hero: copy + search on the left, a "ticket" for this week's pick on the right */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-10 sm:px-8 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-20 lg:py-20" aria-labelledby="hero-title">
        <div>
          <p className="text-xs font-bold text-brand">CAIRO &middot; THIS WEEKEND AND BEYOND</p>
          <h1 id="hero-title" className="mt-4 font-display text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">Find your people. Plan the whole day.</h1>
          <p className="mt-6 max-w-xl text-lg">Rooftop gigs, makers markets, Saturday morning runs. See what&rsquo;s on near you, save what catches your eye and line it all up into one plan.</p>

          <form onSubmit={handleSearch} role="search" aria-label="Search events" className="mt-8 grid gap-4 rounded-2xl bg-sand p-4 sm:grid-cols-[1fr_170px_auto] sm:items-end sm:p-5">
            <div><label htmlFor="q" className="text-sm font-bold">Event or venue</label>
              <input id="q" name="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try &ldquo;jazz&rdquo; or &ldquo;Riverside Hall&rdquo;" className="mt-2 h-12 w-full rounded-lg border-2 border-brand bg-white px-4 placeholder:text-plum/70" /></div>
            <div><label htmlFor="city" className="text-sm font-bold">City</label>
              <select id="city" name="city" value={city} onChange={(e) => setCity(e.target.value)} className="mt-2 h-12 w-full rounded-lg border-2 border-brand bg-white px-4"><option>Cairo</option><option>Giza</option><option>Alexandria</option></select></div>
            <button type="submit" className="h-12 rounded-lg bg-brand px-7 font-bold text-canvas">Search</button>
          </form>
          <p className="mt-4 text-sm">Popular right now:{' '}
            <Link to="/events?price=free" className="font-bold text-brand underline">Free this weekend</Link>,{' '}
            <Link to="/events?category=music" className="font-bold text-brand underline">Live music</Link>,{' '}
            <Link to="/events?category=sports" className="font-bold text-brand underline">Morning runs</Link></p>
        </div>

        {featured && <PickTicket event={featured} />}
      </section>

      {/* Categories */}
      <section className="border-y border-mist" aria-labelledby="cat-title">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 lg:flex lg:items-center lg:gap-12">
          <h2 id="cat-title" className="font-display text-2xl lg:w-56 lg:shrink-0">What are you in the mood for?</h2>
          <ul className="mt-6 flex flex-wrap gap-3 lg:mt-0" role="list">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <Link to={`/events?category=${cat.id}`} className="flex min-h-11 items-center gap-3 rounded-full border-2 border-brand px-5 py-2.5 font-bold text-brand hover:bg-sand">
                  {CATEGORY_ICONS[cat.id]}
                  {cat.label} <span className="font-normal">{events.filter((e) => e.category === cat.id).length}</span>
                </Link>
              </li>
            ))}
            <li><Link to="/events?price=free" className="flex min-h-11 items-center gap-3 rounded-full bg-sand px-5 py-2.5 font-bold text-brand hover:underline">
              Free entry <span className="font-normal">{freeCount}</span></Link></li>
          </ul>
        </div>
      </section>

      {/* Featured events: one big card + a short list beside it */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8 lg:py-20" aria-labelledby="shortlist-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-bold text-brand">HANDPICKED</p>
            <h2 id="shortlist-title" className="mt-2 font-display text-4xl">This week&rsquo;s shortlist</h2></div>
          <Link to="/events" className="font-bold text-brand underline">Browse all {events.length} events</Link>
        </div>

        {/* Shared status UI: error (with Retry) first, then loading, then the events. */}
        {error ? (
          <StatusMessage error={error} onRetry={retryEvents} />
        ) : loading ? (
          <StatusMessage loading label="Loading this week's events…" />
        ) : featured ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <FeaturedEvent event={featured} isSaved={itinerary.includes(featured.id)} onSave={() => handleSave(featured.id)} />
            <ul className="flex flex-col gap-4" role="list" aria-label="More events this week">
              {shortlist.map((e) => (
                <ShortlistItem key={e.id} event={e} />
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-8">No upcoming events right now. <Link to="/events" className="font-bold text-brand underline">Browse everything</Link></p>
        )}
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-8 lg:pb-20" aria-labelledby="how-title">
        <h2 id="how-title" className="font-display text-4xl">Three steps. No group chat chaos.</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3" role="list">
          <li className="border-t-2 border-dashed border-brand/70 pt-5">
            <p className="font-display text-3xl text-brand" aria-hidden="true">01</p>
            <h3 className="mt-2 text-lg font-bold">Discover</h3>
            <p className="mt-2">Filter by date, category, price or neighborhood. Free events are one tap away.</p>
          </li>
          <li className="border-t-2 border-dashed border-brand/70 pt-5">
            <p className="font-display text-3xl text-brand" aria-hidden="true">02</p>
            <h3 className="mt-2 text-lg font-bold">Save</h3>
            <p className="mt-2">Keep a shortlist of maybes and mark the ones you&rsquo;re definitely going to.</p>
          </li>
          <li className="border-t-2 border-dashed border-brand/70 pt-5">
            <p className="font-display text-3xl text-brand" aria-hidden="true">03</p>
            <h3 className="mt-2 text-lg font-bold">Plan the day</h3>
            <p className="mt-2">Drop events onto a timeline. We flag anything that overlaps, then export it to your calendar.</p>
          </li>
        </ol>
      </section>

      {/* Itinerary teaser (a fixed example, not the user's real plan) */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-8 lg:pb-20" aria-labelledby="plan-title">
        <div className="grid gap-10 rounded-2xl bg-brand p-6 text-canvas sm:p-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <p className="text-xs font-bold text-sand">ITINERARY PLANNER</p>
            <h2 id="plan-title" className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Saturday, sorted.</h2>
            <p className="mt-4 max-w-md">Line up the market, lunch and a workshop in one timeline. If two things clash, you&rsquo;ll know before you leave the house.</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link to="/itinerary" className="rounded-lg bg-canvas px-6 py-3 font-bold text-brand">Start a plan</Link>
              <Link to="/register" className="font-bold text-canvas underline">Create a free account</Link>
            </div>
          </div>
          <ol className="space-y-3 rounded-2xl bg-canvas p-5 text-plum sm:p-6" aria-label="Example itinerary for a Saturday">
            <li className="flex gap-4"><span className="w-20 shrink-0 pt-3 text-sm font-bold text-brand">10:00 AM</span>
              <div className="flex-1 rounded-lg border-2 border-brand p-3"><p className="font-bold">Neighborhood Makers Market</p><p className="text-sm">Riverside Hall</p></div></li>
            <li className="flex gap-4"><span className="w-20 shrink-0 pt-3 text-sm font-bold text-brand">1:00 PM</span>
              <div className="flex-1 rounded-lg border-2 border-brand p-3"><p className="font-bold">Pottery taster session</p><p className="text-sm">Fustat Clay Studio &middot; until 3:00 PM</p></div></li>
            <li className="flex gap-4"><span className="w-20 shrink-0 pt-3 text-sm font-bold text-brand">2:30 PM</span>
              <div className="flex-1 rounded-lg border-2 border-l-8 border-plum bg-sand p-3">
                <p className="font-bold">Zine &amp; Book Swap</p><p className="text-sm">Downtown Library</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-bold">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M12 3 2 21h20z" /><path d="M12 10v5M12 18v.5" /></svg>
                  Overlaps with Pottery by 30 min</p></div></li>
          </ol>
        </div>
      </section>
    </>
  )
}

// The tilted "ticket" in the hero.
function PickTicket({ event }) {
  const { weekday, day, month } = dateParts(event.date)

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="absolute inset-0 hidden -rotate-3 rounded-2xl border-2 border-brand sm:block" aria-hidden="true"></div>
      <article className="relative rounded-2xl bg-sand p-6 sm:rotate-1 sm:p-8" aria-labelledby="pick-title">
        <div className="flex justify-between text-xs font-bold text-brand"><span>THIS WEEK&rsquo;S PICK</span><span className="font-normal">No. 041</span></div>
        <div className="mt-6 flex items-start justify-between gap-4">
          <div className="rounded-lg bg-canvas px-4 py-3 text-center">
            <p className="text-xs font-bold text-brand">{weekday}</p><p className="font-display text-4xl leading-none">{day}</p><p className="text-xs font-bold text-brand">{month}</p>
          </div>
          {event.status && <span className="rounded bg-plum px-3 py-1 text-xs font-bold text-canvas">{STATUS_LABELS[event.status]}</span>}
        </div>
        <h2 id="pick-title" className="mt-6 font-display text-4xl leading-tight">{event.title}</h2>
        <p className="mt-2">{event.description}</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
          <div><dt className="text-xs font-bold text-brand">DOORS</dt><dd className="mt-1">{formatTime(event.start)}</dd></div>
          <div><dt className="text-xs font-bold text-brand">WHERE</dt><dd className="mt-1">{event.venue}</dd></div>
        </dl>
        <div className="relative mt-8">
          <div className="-mx-6 border-t-2 border-dashed border-brand/70 sm:-mx-8" aria-hidden="true"></div>
          <span className="absolute -left-9 -top-3 h-6 w-6 rounded-full bg-canvas sm:-left-11" aria-hidden="true"></span>
          <span className="absolute -right-9 -top-3 h-6 w-6 rounded-full bg-canvas sm:-right-11" aria-hidden="true"></span>
        </div>
        <div className="mt-6 flex items-end justify-between gap-4">
          <div><p className="text-xs font-bold text-brand">TICKETS FROM</p><p className="font-display text-3xl">{formatPrice(event.price)}</p></div>
          <Link to={`/events/${event.id}`} className="rounded-lg bg-brand px-5 py-3 font-bold text-canvas">See event<span className="sr-only">: {event.title}</span></Link>
        </div>
        <svg className="mt-6 h-8 w-full" viewBox="0 0 200 24" preserveAspectRatio="none" fill="#3D1534" aria-hidden="true">
          <path d="M0 0h3v24H0zM6 0h1v24H6zM10 0h4v24h-4zM17 0h1v24h-1zM21 0h2v24h-2zM27 0h1v24h-1zM31 0h4v24h-4zM38 0h2v24h-2zM43 0h1v24h-1zM47 0h3v24h-3zM53 0h1v24h-1zM57 0h2v24h-2zM62 0h4v24h-4zM69 0h1v24h-1zM73 0h2v24h-2zM79 0h3v24h-3zM85 0h1v24h-1zM89 0h2v24h-2zM94 0h4v24h-4zM101 0h1v24h-1zM105 0h3v24h-3zM111 0h1v24h-1zM115 0h2v24h-2zM120 0h4v24h-4zM127 0h1v24h-1zM131 0h3v24h-3zM137 0h2v24h-2zM142 0h1v24h-1zM146 0h4v24h-4zM153 0h1v24h-1zM157 0h2v24h-2zM162 0h3v24h-3zM168 0h1v24h-1zM172 0h4v24h-4zM179 0h1v24h-1zM183 0h2v24h-2zM188 0h3v24h-3zM194 0h1v24h-1zM197 0h3v24h-3z" />
        </svg>
      </article>
    </div>
  )
}

// The big card on the left of the shortlist.
function FeaturedEvent({ event, isSaved, onSave }) {
  return (
    <article className="overflow-hidden rounded-2xl border-2 border-brand md:grid md:grid-cols-2 lg:col-span-2" aria-labelledby="feat-title">
      <EventPoster event={event} className="h-64 w-full md:h-full" />
      <div className="flex flex-col p-6 sm:p-8">
        <div className="flex flex-wrap gap-2">
          <span className="rounded bg-sand px-3 py-1 text-xs font-bold text-brand">{categoryLabel(event.category).toUpperCase()}</span>
          {event.status && <span className="rounded bg-plum px-3 py-1 text-xs font-bold text-canvas">{STATUS_LABELS[event.status]}</span>}
        </div>
        <h3 id="feat-title" className="mt-5 font-display text-3xl leading-tight"><Link to={`/events/${event.id}`} className="hover:underline">{event.title}</Link></h3>
        <p className="mt-3">{event.description}</p>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex gap-3"><dt className="w-16 shrink-0 text-xs font-bold text-brand">WHEN</dt><dd>{shortDate(event.date)} &middot; {formatTime(event.start)}</dd></div>
          <div className="flex gap-3"><dt className="w-16 shrink-0 text-xs font-bold text-brand">WHERE</dt><dd>{event.venue}, {event.address}</dd></div>
          <div className="flex gap-3"><dt className="w-16 shrink-0 text-xs font-bold text-brand">PRICE</dt><dd>{event.price === 0 ? 'Free' : `From ${formatPrice(event.price)}`}</dd></div>
        </dl>
        <div className="mt-auto flex flex-wrap gap-3 pt-8">
          <Link to={`/events/${event.id}`} className="rounded-lg bg-brand px-5 py-3 font-bold text-canvas">View details</Link>
          <button type="button" onClick={onSave} aria-pressed={isSaved} className="rounded-lg border-2 border-brand px-5 py-3 font-bold text-brand">
            {isSaved ? 'Saved to itinerary' : 'Save to itinerary'}
          </button>
        </div>
      </div>
    </article>
  )
}

// One row in the list beside the featured card.
function ShortlistItem({ event }) {
  const { weekday, day, month } = dateParts(event.date)

  // Badge: status wins (e.g. SELLING FAST), otherwise show the price.
  let badge = <span className="rounded bg-canvas px-2 py-0.5 text-xs font-bold text-brand">{formatPrice(event.price).toUpperCase()}</span>
  if (event.status === 'selling-fast' || event.status === 'sold-out') {
    badge = <span className="rounded bg-plum px-2 py-0.5 text-xs font-bold text-canvas">{STATUS_LABELS[event.status]}</span>
  }

  return (
    <li className="flex gap-4 rounded-2xl bg-sand p-4">
      <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-canvas py-2"><span className="text-xs font-bold text-brand">{weekday}</span><span className="font-display text-2xl leading-none">{day}</span><span className="text-xs font-bold text-brand">{month}</span></div>
      <div className="min-w-0">{badge}
        <h3 className="mt-2 font-bold leading-snug"><Link to={`/events/${event.id}`} className="hover:underline">{event.title}</Link></h3>
        <p className="text-sm">{formatTime(event.start)} &middot; {event.venue}</p></div>
    </li>
  )
}
