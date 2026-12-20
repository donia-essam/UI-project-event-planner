import { act, renderHook, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@app/context/AuthContext'
import { EventsProvider, useEvents } from '@app/context/EventsContext'
import { seedSession } from './helpers/renderWithProviders'

const wrapper = ({ children }) => (
  <MemoryRouter><AuthProvider><EventsProvider>{children}</EventsProvider></AuthProvider></MemoryRouter>
)

async function setup() {
  seedSession()
  const hook = renderHook(() => useEvents(), { wrapper })
  await waitFor(() => expect(hook.result.current.loading).toBe(false))
  return hook
}

describe('EventsContext (shared state)', () => {
  it('loads events and exposes them through the hook', async () => {
    const { result } = await setup()
    expect(result.current.events.length).toBeGreaterThan(20)
    expect(result.current.getEvent('cairo-jazz-nights').title).toBe('Cairo Jazz Nights')
  })

  it('toggleSaved adds and removes an id', async () => {
    const { result } = await setup()
    act(() => result.current.toggleSaved('cairo-jazz-nights'))
    expect(result.current.saved).toContain('cairo-jazz-nights')
    act(() => result.current.toggleSaved('cairo-jazz-nights'))
    expect(result.current.saved).not.toContain('cairo-jazz-nights')
  })

  it('attending a paid event records a purchase and un-attending removes it', async () => {
    const { result } = await setup()
    act(() => result.current.toggleAttending('zamalek-rooftop-jam'))
    expect(result.current.attending).toContain('zamalek-rooftop-jam')
    expect(result.current.purchases).toEqual([expect.objectContaining({ id: 'zamalek-rooftop-jam', amount: 250 })])
    act(() => result.current.toggleAttending('zamalek-rooftop-jam'))
    expect(result.current.purchases).toHaveLength(0)
  })

  it('attending a free event does not create a purchase', async () => {
    const { result } = await setup()
    act(() => result.current.toggleAttending('build-for-cairo'))
    expect(result.current.purchases).toHaveLength(0)
  })

  it('addEvent and deleteEvent keep user lists in sync (CRUD)', async () => {
    const { result } = await setup()
    let created
    await act(async () => { created = await result.current.addEvent({ title: 'My Event', price: 10, date: '2026-12-30' }) })
    expect(result.current.getEvent(created.id)).toBeTruthy()
    act(() => result.current.toggleSaved(created.id))
    await act(async () => { await result.current.deleteEvent(created.id) })
    expect(result.current.getEvent(created.id)).toBeUndefined()
    expect(result.current.saved).not.toContain(created.id)
  })

  it('reports an error and retries successfully', async () => {
    localStorage.clear()
    seedSession()
    globalThis.fetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) })
    const { result } = renderHook(() => useEvents(), { wrapper })
    await waitFor(() => expect(result.current.error).toMatch(/could not load/i))
    act(() => result.current.retryEvents())
    await waitFor(() => expect(result.current.events.length).toBeGreaterThan(0))
    expect(result.current.error).toBe('')
  })

  it('throws when used outside the provider', () => {
    expect(() => renderHook(() => useEvents())).toThrow(/inside EventsProvider/)
  })
})
