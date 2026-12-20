import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Dashboard from '@app/pages/Dashboard'
import { renderWithProviders, seedSession } from './helpers/renderWithProviders'

beforeEach(() => {
  // Fix "today" so the upcoming list and the yearly charts are predictable.
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 20, 12) })
})

describe('Dashboard page', () => {
  it('shows a loading status first, then the statistics from shared state', async () => {
    seedSession({
      saved: ['cairo-jazz-nights', 'zamalek-rooftop-jam', 'build-for-cairo'],
      attending: ['zamalek-rooftop-jam', 'giza-sports-festival', 'cairo-jazz-nights'],
      purchases: [
        { id: 'zamalek-rooftop-jam', amount: 250, date: '2026-12-01' },
        { id: 'giza-sports-festival', amount: 400, date: '2026-12-05' },
      ],
    })
    renderWithProviders(<Dashboard />)
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i)

    const stats = await screen.findByRole('region', { name: /your statistics/i })
    expect(within(stats).getByText('Upcoming booked').parentElement).toHaveTextContent('1') // only Giza (Dec 20); the others have passed
    expect(within(stats).getByText('Saved events').parentElement).toHaveTextContent('3')
    expect(within(stats).getByText('Total spent').parentElement).toHaveTextContent('$650')
  })

  it('renders the three accessible charts', async () => {
    seedSession({ saved: ['cairo-jazz-nights', 'zamalek-rooftop-jam'], attending: ['zamalek-rooftop-jam'] })
    renderWithProviders(<Dashboard />)
    expect(await screen.findByRole('img', { name: /events attended by month/i })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /saved events by category/i })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /spending by month/i })).toBeInTheDocument()
  })

  it('shows empty states when the user has no activity', async () => {
    seedSession()
    renderWithProviders(<Dashboard />)
    expect(await screen.findByText('No saved events yet')).toBeInTheDocument()
    expect(screen.getByText('Nothing booked yet')).toBeInTheDocument()
  })

  it('shows an error with retry when events fail to load, then recovers', async () => {
    seedSession()
    globalThis.fetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) })
    renderWithProviders(<Dashboard />)
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load events/i)

    const { default: userEvent } = await import('@testing-library/user-event')
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(screen.getByRole('button', { name: /try again/i }))
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })
})
