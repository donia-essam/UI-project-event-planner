// Owner: Nour (Phase 4, bonus Track 2: custom hooks & URL state).
import { useSearchParams } from 'react-router-dom'

/**
 * Keeps a page's filters in the URL query string, e.g. /events?q=jazz&category=music.
 *
 * Why the URL and not useState? The URL survives a refresh, can be shared or
 * bookmarked, and lets other pages (like the Home search) open Explore with
 * filters already applied just by linking to it.
 *
 * @param {Object<string, string>} defaults Every filter name with its default value,
 *   e.g. { q: '', category: '', price: 'any' }. Only these keys are read from the URL.
 * @returns {[Object<string, string>, Function]} `[filters, setFilters]`, used like useState:
 *   - `filters` holds the current value of every key (from the URL, or the default).
 *   - `setFilters(next)` accepts a new filters object, or a function that gets the
 *     current filters and returns the new ones.
 *
 * @example
 * const [filters, setFilters] = useUrlFilters({ q: '', category: '' })
 * setFilters(current => ({ ...current, category: 'music' })) // URL becomes ?category=music
 */
export function useUrlFilters(defaults) {
  const [searchParams, setSearchParams] = useSearchParams()

  // Read each filter from the URL; fall back to its default when it isn't there.
  const filters = {}
  for (const key of Object.keys(defaults)) {
    filters[key] = searchParams.get(key) ?? defaults[key]
  }

  function setFilters(next) {
    const values = typeof next === 'function' ? next(filters) : next

    // Write only the values that differ from the default, so the URL stays short
    // (no "?q=&category=&price=any").
    const params = new URLSearchParams()
    for (const key of Object.keys(defaults)) {
      const value = values[key] ?? defaults[key]
      if (value !== defaults[key]) params.set(key, value)
    }

    // replace: true updates the address bar without adding a history entry for
    // every key press, so the Back button still leaves the page in one click.
    setSearchParams(params, { replace: true })
  }

  return [filters, setFilters]
}
