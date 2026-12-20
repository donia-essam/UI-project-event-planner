import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useEvents } from '../../context/EventsContext'
import StatusMessage from '../ui/StatusMessage'

// The frame every page shares. <Outlet /> is where the matched child route renders.
export default function Layout() {
  const { pathname } = useLocation()
  const [theme] = useLocalStorage('ep_theme', 'light')
  const { error, retryEvents } = useEvents()

  // In an SPA the browser doesn't reset scroll on navigation, so we do it
  // ourselves whenever the path changes.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-canvas">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="grow">
        {/* If loading the events fails, every page shows the same error box with a Retry button. */}
        {error && <div className="px-4 sm:px-8"><StatusMessage type="error" message={error} onRetry={retryEvents} /></div>}
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
