import { beforeEach, describe, expect, it } from 'vitest'
import {
  changeEvent, createEvent, deleteStoredEvent, getStoredEvent, listEvents,
} from '@app/services/eventsService'

describe('eventsService (mock REST API)', () => {
  beforeEach(() => localStorage.clear())

  it('GET list loads the seed data on first use and stores it', async () => {
    const events = await listEvents()
    expect(events.length).toBeGreaterThan(20)
    expect(JSON.parse(localStorage.getItem('ep_events'))).toHaveLength(events.length)
  })

  it('POST creates an event', async () => {
    const before = await listEvents()
    const created = await createEvent({ id: 'test-event', title: 'Test event', price: 0 })
    expect(created.id).toBe('test-event')
    expect(await listEvents()).toHaveLength(before.length + 1)
    expect((await getStoredEvent('test-event')).title).toBe('Test event')
  })

  it('PUT updates only the changed fields and keeps the id', async () => {
    await listEvents()
    const updated = await changeEvent('cairo-jazz-nights', { title: 'Renamed', id: 'hacked' })
    const event = updated.find((item) => item.title === 'Renamed')
    expect(event.id).toBe('cairo-jazz-nights')
    expect(event.city).toBe('Cairo')
  })

  it('DELETE removes the event', async () => {
    await listEvents()
    const updated = await deleteStoredEvent('cairo-jazz-nights')
    expect(updated.some((item) => item.id === 'cairo-jazz-nights')).toBe(false)
  })

  it('reports 404 style errors for unknown events', async () => {
    await listEvents()
    await expect(getStoredEvent('nope')).rejects.toThrow(/not found/i)
    await expect(changeEvent('nope', {})).rejects.toThrow(/not found/i)
    await expect(deleteStoredEvent('nope')).rejects.toThrow(/not found/i)
  })

  it('surfaces a loading error when the seed file cannot be fetched', async () => {
    globalThis.fetch.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) })
    await expect(listEvents()).rejects.toThrow(/could not load/i)
  })
})
