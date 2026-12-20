// Owner: Nour. One shared box for "loading" and "error" states, so every page
// shows them the same way.
//
// <StatusMessage type="loading" message="Loading events…" />
// <StatusMessage type="error" message={error} onRetry={retryEvents} />
export default function StatusMessage({ type = 'loading', message, onRetry }) {
  if (type === 'error') {
    return (
      // role="alert" makes screen readers announce the error straight away
      <div role="alert" className="mx-auto my-6 flex max-w-7xl flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-plum bg-sand p-5 text-plum">
        <p><span className="font-bold">Something went wrong.</span> {message || 'Please try again.'}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="rounded-lg bg-brand px-5 py-2.5 font-bold text-canvas">
            Retry
          </button>
        )}
      </div>
    )
  }

  return (
    // role="status" is announced politely, without interrupting the user
    <p role="status" className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-10 sm:px-8">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" aria-hidden="true"></span>
      {message || 'Loading…'}
    </p>
  )
}
