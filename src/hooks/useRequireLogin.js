// Owner: Nour (Phase 4, bonus Track 2: custom hooks & URL state).
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Gives a click handler a quick "are you logged in?" check.
 *
 * Saving or attending an event needs an account. Instead of repeating the same
 * redirect code on every page, a page calls this hook once and uses the
 * function it returns at the start of its click handlers.
 *
 * Guests are sent to /login with `state.from` set to the current page, so the
 * Login page can send them straight back after they sign in.
 *
 * @returns {() => boolean} `requireLogin()`: returns `true` if someone is logged
 *   in; otherwise redirects to /login and returns `false`.
 *
 * @example
 * const requireLogin = useRequireLogin()
 * function handleSave() {
 *   if (!requireLogin()) return // a guest was sent to /login
 *   toggleSaved(event.id)
 * }
 */
export function useRequireLogin() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  return function requireLogin() {
    if (user) return true
    navigate('/login', { state: { from: location } })
    return false
  }
}
