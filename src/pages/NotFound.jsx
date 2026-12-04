import { Link } from 'react-router-dom'

// Shown for any URL that doesn't match a route (path="*") and for unknown event ids.
export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-8" aria-labelledby="nf-title">
      <p className="text-xs font-bold text-brand">ERROR 404</p>
      <h1 id="nf-title" className="mt-4 font-display text-5xl leading-tight">This page wandered off.</h1>
      <p className="mt-4 text-lg">We couldn&rsquo;t find what you were looking for, but there&rsquo;s plenty happening elsewhere.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="rounded-lg bg-brand px-6 py-3 font-bold text-canvas">Back to home</Link>
        <Link to="/events" className="rounded-lg border-2 border-brand px-6 py-3 font-bold text-brand">Explore events</Link>
      </div>
    </section>
  )
}
