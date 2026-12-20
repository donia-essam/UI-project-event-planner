import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import { useEvents } from '../../context/EventsContext'

export default function Layout() {
  const { pathname } = useLocation()
  const { error, retryEvents } = useEvents()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-canvas">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="grow">
        {error && <div role="alert" className="mx-auto max-w-7xl p-4 text-plum">{error} <button type="button" onClick={retryEvents} className="font-bold text-brand underline">Retry</button></div>}
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}