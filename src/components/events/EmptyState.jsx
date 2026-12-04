import { Link } from "react-router-dom";

export default function EmptyState({
  title = "Nothing here yet",
  text = "Try changing your filters or explore events to find something you like.",
  action,
  className = "",
}) {
  return (
    <section className={`rounded-2xl border border-dashed border-mist bg-white/60 px-6 py-12 text-center ${className}`} aria-live="polite">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sand text-brand" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 5 5" />
        </svg>
      </span>
      <h2 className="mt-4 font-display text-2xl text-plum">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-plum/70">{text}</p>
      {action ? (
        <div className="mt-5">
          {typeof action === "string" ? (
            <Link to="/events" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-plum">{action}</Link>
          ) : action}
        </div>
      ) : null}
    </section>
  );
}
