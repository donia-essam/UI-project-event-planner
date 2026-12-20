import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import { useLocalStorage } from "../hooks/useLocalStorage";
import EventCard from "../components/events/EventCard";
import EmptyState from "../components/events/EmptyState";
import FilterSidebar from "../components/events/FilterSidebar";

const emptyFilters = { q: "", category: "", city: "", price: "any", from: "", to: "", sort: "date-asc" };

function readInitialFilters(params) {
  return {
    ...emptyFilters,
    q: params.get("q") || "",
    category: params.get("category") || "",
    city: params.get("city") || "",
    price: params.get("price") || "any",
  };
}

function DeleteDialog({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-plum/55 p-4" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="w-full max-w-md rounded-2xl bg-canvas p-6 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="delete-event-title" onKeyDown={e => { if (e.key === "Escape") onClose(); }}>
        <h2 id="delete-event-title" className="font-display text-2xl">{title}</h2>
        {children}
      </section>
    </div>
  );
}

export default function Explore({ Modal = DeleteDialog } = {}) {
  const { events, loading, user, deleteEvent, addToItinerary, itinerary } = useEvents();
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => readInitialFilters(searchParams));
  const [page, setPage] = useState(1);
  const [view, setView] = useLocalStorage("ep_view", "grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteEvent(pendingDelete.id);
      setPendingDelete(null);
    } catch (err) {
      setDeleteError(err.message || "Could not delete the event. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  useEffect(() => setPage(1), [filters.q, filters.category, filters.city, filters.price, filters.from, filters.to, filters.sort]);

  const results = useMemo(() => {
    const q = filters.q.trim().toLocaleLowerCase();
    return events
      .filter(event => !q || `${event.title} ${event.venue} ${event.description || ""}`.toLocaleLowerCase().includes(q))
      .filter(event => !filters.category || event.category === filters.category)
      .filter(event => !filters.city || event.city === filters.city)
      .filter(event => filters.price === "free" ? event.price === 0 : filters.price === "paid" ? event.price > 0 : true)
      .filter(event => (!filters.from || event.date >= filters.from) && (!filters.to || event.date <= filters.to));
  }, [events, filters.q, filters.category, filters.city, filters.price, filters.from, filters.to]);

  const sorted = useMemo(() => [...results].sort((a, b) => {
    switch (filters.sort) {
      case "price-asc": return a.price - b.price || a.date.localeCompare(b.date);
      case "price-desc": return b.price - a.price || a.date.localeCompare(b.date);
      case "title-asc": return a.title.localeCompare(b.title);
      case "date-asc":
      default: return a.date.localeCompare(b.date) || a.start.localeCompare(b.start);
    }
  }), [results, filters.sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / 9));
  const visible = sorted.slice((page - 1) * 9, page * 9);
  const hasFilters = Boolean(filters.q || filters.category || filters.city || filters.price !== "any" || filters.from || filters.to);
  const clearFilters = () => setFilters(emptyFilters);
  const categoryCounts = useMemo(() => events.reduce((counts, event) => {
    counts[event.category] = (counts[event.category] || 0) + 1;
    return counts;
  }, {}), [events]);
  const setThisWeek = () => {
    const from = new Date();
    const to = new Date(from);
    to.setDate(to.getDate() + 6);
    const localDate = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    setFilters(current => ({ ...current, from: localDate(from), to: localDate(to) }));
  };

  const eventActions = useCallback(event => (
    <>
      {addToItinerary ? <button type="button" onClick={() => { addToItinerary(event.id); setNotice(itinerary.includes(event.id) ? "Already in your itinerary" : "Added to your itinerary"); }} className="cursor-pointer rounded-lg border border-brand px-3 py-2 text-xs font-bold text-brand hover:bg-sand">Add to itinerary</button> : null}
      {user?.email && event.createdBy === user.email ? (
        <>
          <Link to={`/events/${encodeURIComponent(event.id)}/edit`} className="rounded-lg border border-mist px-3 py-2 text-xs font-bold text-brand hover:bg-sand">Edit</Link>
          <button type="button" onClick={() => setPendingDelete(event)} className="rounded-lg border border-mist px-3 py-2 text-xs font-bold text-plum hover:bg-sand">Delete</button>
        </>
      ) : null}
    </>
  ), [addToItinerary, user, itinerary]);

  if (loading) return <p className="mx-auto max-w-7xl px-4 py-10 sm:px-8" role="status">Loading events…</p>;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-8 sm:pt-10">
      <div role="status" aria-live="polite">{notice && <p className="fixed bottom-20 right-4 z-50 rounded-lg bg-brand px-4 py-3 text-sm font-bold text-white shadow-lg md:bottom-6">{notice}</p>}</div>
      <section aria-labelledby="explore-title">
        <p className="text-[10px] font-bold tracking-[.16em] text-brand sm:text-xs">YOUR CITY, A LITTLE MORE ALIVE</p>
        <h1 id="explore-title" className="mt-3 max-w-4xl font-display text-4xl leading-tight sm:text-5xl">Find something worth going out for.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-plum/70 sm:text-base">Good plans start close to home. Browse what&rsquo;s happening around Cairo.</p>

        <form role="search" onSubmit={e => e.preventDefault()} className="mt-6 grid gap-3 rounded-2xl border border-mist/80 bg-white dark:bg-sand p-3 sm:grid-cols-[minmax(0,1fr)_210px_auto] sm:items-center sm:gap-0 sm:p-2">
          <label className="flex min-h-11 items-center gap-3 px-2 sm:px-4">
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
            <span className="sr-only">Search events, artists or venues</span>
            <input type="search" value={filters.q} onChange={e => setFilters(current => ({ ...current, q: e.target.value }))} placeholder="Search events, artists or venues" className="min-w-0 flex-1 border-0 bg-transparent text-sm placeholder:text-plum/55 focus:outline-none focus:ring-0" />
          </label>
          <label className="flex min-h-11 items-center gap-3 rounded-lg border border-mist px-3 sm:rounded-none sm:border-0 sm:border-l sm:px-5">
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
            <span className="sr-only">City</span>
            <select value={filters.city} onChange={e => setFilters(current => ({ ...current, city: e.target.value }))} className="w-full bg-transparent text-sm focus:outline-none"><option value="">Cairo, Giza &amp; Alexandria</option><option value="Cairo">Cairo</option><option value="Giza">Giza</option><option value="Alexandria">Alexandria</option></select>
          </label>
          <button type="submit" className="min-h-11 rounded-lg bg-brand px-6 text-sm font-bold text-white dark:text-canvas hover:bg-plum">Search events</button>
        </form>

        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 text-xs sm:flex-wrap sm:overflow-visible" aria-label="Popular searches">
          <span className="shrink-0 text-plum/65">Popular:</span>
          <button type="button" onClick={setThisWeek} className="shrink-0 rounded-full bg-sand px-4 py-2 font-semibold">This week</button>
          <button type="button" onClick={() => setFilters(current => ({ ...current, category: "music" }))} className="shrink-0 rounded-full border border-mist bg-white/80 dark:bg-sand px-4 py-2">Music</button>
          <button type="button" onClick={() => setFilters(current => ({ ...current, category: "food" }))} className="shrink-0 rounded-full border border-mist bg-white/80 dark:bg-sand px-4 py-2">Food</button>
          <button type="button" onClick={() => setFilters(current => ({ ...current, category: "sports" }))} className="shrink-0 rounded-full border border-mist bg-white/80 dark:bg-sand px-4 py-2">Outdoors</button>
        </div>
      </section>

      <section className="mt-9 sm:mt-12" aria-labelledby="results-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 id="results-title" className="font-display text-3xl">Events for your next good day</h2><p className="mt-2 text-sm text-plum/65" aria-live="polite">{sorted.length} {sorted.length === 1 ? "event" : "events"} around Cairo</p></div>
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <Link to="/events/new" className="inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-4 text-sm font-bold text-white dark:text-canvas hover:bg-plum">Add event</Link>
            <div className="hidden items-center gap-3 md:flex">
            <label className="flex items-center gap-2 rounded-lg border border-mist bg-white dark:bg-sand px-4 py-3 text-sm"><span className="text-plum/60">Sort:</span><select value={filters.sort} onChange={e => setFilters(current => ({ ...current, sort: e.target.value }))} className="bg-transparent font-semibold"><option value="date-asc">Soonest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="title-asc">Title A–Z</option></select></label>
            <div className="flex rounded-lg border border-mist bg-white dark:bg-sand p-1" role="group" aria-label="Event layout">
              <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`grid h-9 w-10 place-items-center rounded-md ${view === "grid" ? "bg-brand text-white dark:text-canvas" : "text-brand"}`} aria-label="Grid view"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg></button>
              <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")} className={`grid h-9 w-10 place-items-center rounded-md ${view === "list" ? "bg-brand text-white dark:text-canvas" : "text-brand"}`} aria-label="List view"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="5" cy="6" r=".8" fill="currentColor"/><circle cx="5" cy="12" r=".8" fill="currentColor"/><circle cx="5" cy="18" r=".8" fill="currentColor"/></svg></button>
            </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-2 md:hidden">
          <button type="button" onClick={() => setFiltersOpen(true)} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-mist bg-white dark:bg-sand text-xs font-semibold text-brand"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 6h16M7 12h10m-7 6h4"/></svg>Filters</button>
          <div className="flex flex-1 rounded-lg border border-mist bg-white dark:bg-sand p-1" role="group" aria-label="Event layout"><button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`flex-1 rounded-md text-xs font-semibold ${view === "grid" ? "bg-brand text-white dark:text-canvas" : "text-brand"}`}>Grid</button><button type="button" aria-pressed={view === "list"} onClick={() => setView("list")} className={`flex-1 rounded-md text-xs font-semibold ${view === "list" ? "bg-brand text-white dark:text-canvas" : "text-brand"}`}>List</button></div>
        </div>
        <label className="mt-3 flex min-h-10 items-center justify-between rounded-lg border border-mist bg-white dark:bg-sand px-3 text-xs md:hidden"><span className="text-plum/60">Sort by</span><select value={filters.sort} onChange={e => setFilters(current => ({ ...current, sort: e.target.value }))} className="bg-transparent font-semibold"><option value="date-asc">Soonest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="title-asc">Title A–Z</option></select></label>

        <div className="mt-5 grid gap-6 md:grid-cols-[260px_minmax(0,1fr)]">
          <FilterSidebar filters={filters} onChange={setFilters} counts={categoryCounts} open={filtersOpen} onClose={() => setFiltersOpen(false)} />
          <div className="min-w-0">
            <div className="mb-4 hidden items-center justify-between md:flex"><span className="text-sm font-semibold">All events</span>{hasFilters ? <button type="button" onClick={clearFilters} className="text-xs font-bold text-brand underline underline-offset-2">Clear filters</button> : null}</div>
            {visible.length ? (
              <>
                <div className={view === "grid" ? "grid gap-4 xl:grid-cols-2" : "grid gap-4"}>
                  {visible.map(event => (
                    <EventCard key={event.id} event={event} view={view} badgeVariant={event.id === "design-futures-forum" ? "new-hot-topic" : undefined} actions={eventActions} />
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-plum/65">
                  <span>Showing {(page - 1) * 9 + 1}–{Math.min(page * 9, sorted.length)} of {sorted.length} events</span>
                  {pageCount > 1 ? <nav className="flex items-center gap-1" aria-label="Event pages">
                    <button type="button" onClick={() => setPage(current => Math.max(1, current - 1))} disabled={page === 1} className="rounded-lg px-3 py-2 font-semibold text-brand disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
                    {Array.from({ length: pageCount }, (_, index) => index + 1).map(number => <button key={number} type="button" onClick={() => setPage(number)} aria-current={page === number ? "page" : undefined} className={`grid h-9 w-9 place-items-center rounded-lg ${page === number ? "bg-brand font-bold text-white dark:text-canvas" : "hover:bg-white dark:hover:bg-sand"}`}>{number}</button>)}
                    <button type="button" onClick={() => setPage(current => Math.min(pageCount, current + 1))} disabled={page === pageCount} className="rounded-lg px-3 py-2 font-semibold text-brand disabled:cursor-not-allowed disabled:opacity-40">Next <span aria-hidden="true">→</span></button>
                  </nav> : null}
                </div>
              </>
            ) : <EmptyState title="No events match those filters" text="Try another search or clear the filters to see all upcoming events." action={<button type="button" onClick={clearFilters} className="min-h-11 rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white dark:text-canvas hover:bg-plum">Clear filters</button>} />}
          </div>
        </div>
      </section>

      <Modal open={Boolean(pendingDelete)} title="Delete event?" onClose={() => setPendingDelete(null)}>
        {pendingDelete ? <>
          <p className="mt-3 text-sm leading-6 text-plum/75">Delete &ldquo;{pendingDelete.title}&rdquo;? This will also remove it from saved lists and itineraries.</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setPendingDelete(null)} className="min-h-11 rounded-lg border border-brand px-4 text-sm font-bold text-brand">Cancel</button>
            <button type="button" disabled={deleting} onClick={confirmDelete} className="min-h-11 rounded-lg bg-plum px-4 text-sm font-bold text-white dark:text-canvas">{deleting ? "Deleting…" : "Delete event"}</button>
          </div>
          {deleteError && <p role="alert" className="mt-3 text-red-700">{deleteError}</p>}
        </> : null}
      </Modal>
    </div>
  );
}
