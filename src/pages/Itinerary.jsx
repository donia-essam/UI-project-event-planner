import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import EmptyState from "../components/events/EmptyState";
import StatusMessage from "../components/ui/StatusMessage";
import { formatTime, longDate } from "../utils/format";

const eventTime = value => value ? formatTime(value) : "Time to be confirmed";
const displayDate = value => longDate(value);

function overlaps(a, b) {
  return a.date === b.date && a.start < b.end && b.start < a.end;
}

function escapeIcs(value = "") {
  return String(value).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function toIcsDate(date, time) {
  return `${date.replaceAll("-", "")}T${(time || "00:00").replace(":", "")}00`;
}

function normaliseItems(itinerary, events) {
  const eventsById = new Map(events.map(event => [event.id, event]));
  return itinerary.map((entry, index) => {
    const eventId = typeof entry === "string" ? entry : (entry.eventId ?? entry.id);
    const event = eventsById.get(eventId) || (typeof entry === "object" && entry.title ? entry : null);
    if (!event) return null;
    return {
      ...event,
      ...(typeof entry === "object" ? entry : {}),
      eventId: event.id,
      id: event.id,
      date: typeof entry === "object" && entry.date ? entry.date : event.date,
      start: typeof entry === "object" && entry.start ? entry.start : event.start,
      end: typeof entry === "object" && entry.end ? entry.end : event.end,
      order: typeof entry === "object" && Number.isFinite(entry.order) ? entry.order : index,
    };
  }).filter(Boolean);
}

export default function Itinerary() {
  const { events, loading, error, retryEvents, itinerary, moveInItinerary, removeFromItinerary } = useEvents();
  const moveFocusId = useRef(null);
  const itemRefs = useRef(new Map());

  const days = useMemo(() => {
    const joined = normaliseItems(itinerary, events);
    const byDate = new Map();
    joined.forEach(item => {
      if (!byDate.has(item.date)) byDate.set(item.date, []);
      byDate.get(item.date).push(item);
    });
    return [...byDate.entries()]
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, items]) => ({
        date,
        items: items.sort((a, b) => a.order - b.order || a.start.localeCompare(b.start)),
      }));
  }, [itinerary, events]);

  useEffect(() => {
    if (!moveFocusId.current) return;
    const article = itemRefs.current.get(moveFocusId.current);
    article?.querySelector("[data-itinerary-control]")?.focus();
    moveFocusId.current = null;
  }, [days]);

  const allItems = days.flatMap(day => day.items);
  const conflictsFor = item => allItems.filter(other => other.id !== item.id && overlaps(item, other));
  const moveWithinDay = (item, dayItems, index, direction) => {
    const neighbor = dayItems[index + (direction === "up" ? -1 : 1)];
    if (!neighbor) return;
    const swaps = Math.abs(item.order - neighbor.order);
    moveFocusId.current = item.id;
    for (let step = 0; step < swaps; step += 1) moveInItinerary(item.id, direction);
  };

  const exportCalendar = () => {
    const entries = allItems.map(item => [
      "BEGIN:VEVENT",
      `UID:${escapeIcs(item.id)}@eventpulse`,
      `DTSTART:${toIcsDate(item.date, item.start)}`,
      `DTEND:${toIcsDate(item.date, item.end)}`,
      `SUMMARY:${escapeIcs(item.title)}`,
      `LOCATION:${escapeIcs([item.venue, item.address].filter(Boolean).join(", "))}`,
      "END:VEVENT",
    ].join("\r\n"));
    const calendar = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//EventPulse//EN", "CALSCALE:GREGORIAN", ...entries, "END:VCALENDAR"].join("\r\n") + "\r\n";
    const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "eventpulse-itinerary.ics";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (error) return <StatusMessage error={error} onRetry={retryEvents} />;
  if (loading) return <StatusMessage loading label="Loading your itinerary…" />;

  if (!allItems.length) {
    return <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8"><EmptyState title="Your itinerary is waiting" text="Save an event to start building a day out. You can arrange events by day and export your plan when it is ready." action={<Link to="/events" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-plum">Explore events</Link>} /></div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-8 sm:pt-10">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-[11px] font-bold tracking-[.16em] text-brand">YOUR PLANS, ALL IN ONE PLACE</p><h1 className="mt-2 font-display text-4xl sm:text-5xl">My itinerary</h1><p className="mt-2 max-w-xl text-sm leading-6 text-plum/70">A little structure, a lot of good plans. Pick a day and make it yours.</p></div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" onClick={exportCalendar} className="min-h-11 rounded-lg border border-brand px-4 text-sm font-bold text-brand hover:bg-white">Export .ics</button>
          <button type="button" onClick={() => window.print()} className="min-h-11 rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-plum">Print plan</button>
        </div>
      </header>

      <section className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-8">
          {days.map(day => (
            <section key={day.date} aria-labelledby={`day-${day.date}`}>
              <header className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-mist/70 pb-3">
                <div><p className="text-[10px] font-bold tracking-[.15em] text-brand">{day.items.length} {day.items.length === 1 ? "EVENT" : "EVENTS"}</p><h2 id={`day-${day.date}`} className="mt-1 font-display text-2xl sm:text-3xl">{displayDate(day.date)}</h2></div>
                <Link to="/events" className="text-xs font-bold text-brand underline underline-offset-2 print:hidden">Add another event</Link>
              </header>

              <ol className="space-y-3" aria-label={`Events on ${displayDate(day.date)}`}>
                {day.items.map((item, index) => {
                  const conflicts = conflictsFor(item);
                  return (
                    <li key={`${item.id}-${item.date}`}>
                      <article id={`itinerary-${item.id}`} ref={node => { if (node) itemRefs.current.set(item.id, node); else itemRefs.current.delete(item.id); }} className="grid gap-4 rounded-2xl border border-mist/70 bg-white/80 p-4 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center sm:p-5" tabIndex={-1}>
                        <div><p className="font-display text-xl">{eventTime(item.start)}</p><p className="mt-1 text-xs text-plum/60">until {eventTime(item.end)}</p></div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[.12em] text-brand">{item.category} · {item.city}</p>
                          <h3 className="mt-1 font-display text-xl"><Link to={`/events/${encodeURIComponent(item.id)}`} className="hover:text-brand">{item.title}</Link></h3>
                          <p className="mt-1 text-xs text-plum/65">{item.venue}{item.address ? ` · ${item.address}` : ""}</p>
                          {conflicts.map(other => <p key={`${other.id}-${other.date}`} role="status" className="mt-3 rounded-lg border border-plum/20 bg-sand/60 px-3 py-2 text-xs font-semibold text-plum">Time conflict with {other.title} ({eventTime(other.start)}–{eventTime(other.end)}).</p>)}
                        </div>
                        <div className="flex items-center justify-end gap-1 print:hidden">
                          <button type="button" data-itinerary-control onClick={() => moveWithinDay(item, day.items, index, "up")} disabled={index === 0} aria-label={`Move “${item.title}” earlier`} title="Move earlier" className="grid h-10 w-10 place-items-center rounded-lg border border-mist text-brand hover:bg-sand disabled:cursor-not-allowed disabled:opacity-35"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg></button>
                          <button type="button" data-itinerary-control onClick={() => moveWithinDay(item, day.items, index, "down")} disabled={index === day.items.length - 1} aria-label={`Move “${item.title}” later`} title="Move later" className="grid h-10 w-10 place-items-center rounded-lg border border-mist text-brand hover:bg-sand disabled:cursor-not-allowed disabled:opacity-35"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 10 6 6 6-6"/></svg></button>
                          <button type="button" onClick={() => removeFromItinerary(item.id)} aria-label={`Remove “${item.title}” from itinerary`} className="ml-1 grid h-10 w-10 place-items-center rounded-lg text-plum/70 hover:bg-sand hover:text-plum"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5"/></svg></button>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>

        <aside className="h-fit rounded-2xl border border-mist/70 bg-white/70 p-5 lg:sticky lg:top-5">
          <h2 className="font-display text-2xl">Plan summary</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-plum/65">Days planned</dt><dd className="font-bold">{days.length}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-plum/65">Events</dt><dd className="font-bold">{allItems.length}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-plum/65">Conflicts</dt><dd className="font-bold">{new Set(allItems.flatMap(item => conflictsFor(item).map(other => [item.id, other.id].sort().join("|")))).size}</dd></div>
          </dl>
          <p className="mt-5 border-t border-mist/60 pt-4 text-xs leading-5 text-plum/65">Your changes save automatically. Use the arrows to reorder events within each day.</p>
          <Link to="/events" className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-plum print:hidden">Explore more events</Link>
        </aside>
      </section>
    </div>
  );
}
