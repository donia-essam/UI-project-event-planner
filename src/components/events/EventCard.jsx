import { Link } from "react-router-dom";
import Badge from "./Badge";

const palettes = {
  music: "from-plum to-brand",
  tech: "from-brand to-mist",
  sports: "from-brand to-plum",
  arts: "from-sand to-mist",
  food: "from-mist to-brand",
};

function EventArtwork({ event }) {
  return (
    <div className={`relative grid h-full min-h-36 w-full place-items-center overflow-hidden bg-gradient-to-br ${palettes[event.category] || "from-sand to-mist"}`}>
      {event.image ? (
        <img src={event.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <svg viewBox="0 0 180 110" className="h-28 w-44 text-canvas/80" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="129" cy="31" r="18" fill="currentColor" opacity=".5" />
          <path d="M12 91h156M25 91V58h29v33m11 0V38h38v53m12 0V52h31v39" />
          <path d="M32 68h6m-6 10h6m43-25h8m-8 11h8m-8 11h8m34-3h7m-7 10h7" />
        </svg>
      )}
      <span className="absolute bottom-3 left-3 rounded-full bg-canvas/90 px-3 py-1 text-[9px] font-bold uppercase tracking-[.12em] text-brand">{event.category}</span>
    </div>
  );
}

function eventDate(date) {
  const parsed = new Date(`${date}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? date : new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(parsed);
}

export default function EventCard({ event, actions, view = "grid", badgeVariant }) {
  if (!event) return null;
  const isList = view === "list";
  const badge = badgeVariant ?? event.status;

  return (
    <article className={`overflow-hidden rounded-2xl border border-mist/70 bg-white/80 transition hover:shadow-md ${isList ? "sm:flex" : ""}`}>
      <Link to={`/events/${encodeURIComponent(event.id)}`} className={`group block ${isList ? "sm:w-52 sm:shrink-0" : ""}`} aria-label={`View ${event.title} details`}>
        <div className={`relative ${isList ? "h-36 sm:h-full" : "h-40 sm:h-44"}`}>
          <EventArtwork event={event} />
          {badge ? <Badge variant={badge} className="absolute right-3 top-3" /> : null}
        </div>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <h2 className="font-display text-xl leading-tight"><Link to={`/events/${encodeURIComponent(event.id)}`} className="hover:text-brand">{event.title}</Link></h2>
        <p className="mt-2 text-xs text-plum/65">{eventDate(event.date)} · {event.start}</p>
        <p className="mt-1 text-xs text-plum/65">{event.venue} · {event.city}</p>
        {event.description ? <p className="mt-3 line-clamp-2 text-sm leading-5 text-plum/75">{event.description}</p> : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
          <span className="text-sm font-bold text-brand">{event.price === 0 ? "Free entry" : `From EGP ${Number(event.price).toLocaleString("en-EG")}`}</span>
          {actions ? <div className="flex flex-wrap items-center gap-2">{typeof actions === "function" ? actions(event) : actions}</div> : (
            <Link to={`/events/${encodeURIComponent(event.id)}`} className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-plum">View event</Link>
          )}
        </div>
      </div>
    </article>
  );
}
