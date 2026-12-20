// Shared loading / error block so every page reports status the same way.
// Usage: <StatusMessage loading label="Loading events…" />
//        <StatusMessage error={error} onRetry={retryEvents} />
export default function StatusMessage({ loading = false, error = '', label = 'Loading…', onRetry }) {
  if (error) {
    return (
      <div role="alert" className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="rounded-2xl border-2 border-red-700 bg-white p-6 text-plum dark:bg-slate-900 dark:text-slate-100">
          <p className="font-bold text-red-700 dark:text-red-300">Something went wrong</p>
          <p className="mt-1 text-sm">{error}</p>
          {onRetry && (
            <button type="button" onClick={onRetry} className="mt-4 rounded-lg bg-brand px-5 py-2 font-bold text-canvas">
              Try again
            </button>
          )}
        </div>
      </div>
    )
  }
  if (loading) {
    return (
      <p role="status" aria-live="polite" className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        {label}
      </p>
    )
  }
  return null
}
