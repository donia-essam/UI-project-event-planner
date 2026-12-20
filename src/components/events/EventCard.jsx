import { Link } from "react-router-dom";
import { memo } from "react";
import Badge from "./Badge";
import EventPoster from "./EventPoster";
import { categoryLabel, formatTime, shortDate } from "../../utils/format";

function priceLabel(price) { return price === 0 ? "Free entry" : `EGP ${Number(price).toLocaleString("en-EG")}`; }

function EventCard({ event, actions, view = "grid", badgeVariant }) {
  if (!event) return null;
  const isList = view === "list";
  const badge = badgeVariant ?? event.status;

  return (
    <article className={`overflow-hidden rounded-2xl border border-mist/70 bg-white/80 dark:bg-sand/60 transition hover:shadow-md ${isList ? "sm:flex" : ""}`}>
      <Link to={`/events/${encodeURIComponent(event.id)}`} className={`group block ${isList ? "sm:w-52 sm:shrink-0" : ""}`} aria-label={`View ${event.title} details`}>
        <div className={`relative overflow-hidden ${isList ? "h-36 sm:h-full sm:min-h-44" : "h-40 sm:h-44"}`}>
          <EventPoster event={event} className="h-full w-full object-cover" />
          {badge ? <Badge variant={badge} className="absolute right-3 top-3" /> : null}
        </div>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <h2 className="font-display text-xl leading-tight"><Link to={`/events/${encodeURIComponent(event.id)}`} className="hover:text-brand">{event.title}</Link></h2>
        <p className="mt-2 text-xs text-plum/65">{shortDate(event.date)} · {formatTime(event.start)}</p>
        <p className="mt-1 text-xs text-plum/65">{event.venue} · {event.city}</p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-[.1em] text-brand">{categoryLabel(event.category)}</p>
        {event.description ? <p className="mt-3 line-clamp-2 text-sm leading-5 text-plum/75">{event.description}</p> : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
          <span className="text-sm font-bold text-brand">{priceLabel(event.price)}</span>
          {actions ? <div className="flex flex-wrap items-center gap-2">{typeof actions === "function" ? actions(event) : actions}</div> : (
            <Link to={`/events/${encodeURIComponent(event.id)}`} className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white dark:text-canvas hover:bg-plum">View event</Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(EventCard);
