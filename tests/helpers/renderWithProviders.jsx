import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '@app/context/AuthContext'
import { EventsProvider } from '@app/context/EventsContext'

const DEMO = { name: 'Demo User', email: 'demo@eventpulse.com' }

// Pre-fills localStorage the same way the app would after a real session.
export function seedSession({ saved = [], attending = [], purchases = [], profile } = {}) {
  localStorage.setItem('ep_session', JSON.stringify(DEMO))
  localStorage.setItem(
    `ep_user_${DEMO.email}`,
    JSON.stringify({
      saved, attending, itinerary: [], purchases,
      profile: profile || { name: 'Demo User', homeCity: 'Cairo', favoriteCategories: [] },
    }),
  )
}

// Renders a page inside the same providers as src/main.jsx.
export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <EventsProvider>{ui}</EventsProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}
