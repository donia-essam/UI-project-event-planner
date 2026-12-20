import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const seed = JSON.parse(readFileSync(resolve(__dirname, '../public/data/events.json'), 'utf8'))

// (If the team moves the app into /frontend, change '../public' to '../frontend/public'.)
// The app loads its first data with fetch("/data/events.json"). In tests we
// answer that request from the real seed file, so no network is needed.
beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => seed })))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})
