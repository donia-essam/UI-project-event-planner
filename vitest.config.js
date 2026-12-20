import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// APP_DIR is where the React source lives. The repo is flat today ('src').
// If the team later moves the app into /frontend, change it to 'frontend/src'
// (and '../public' in tests/setup.js to '../frontend/public').
const APP_DIR = 'src'

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: { alias: { '@app': fileURLToPath(new URL(`./${APP_DIR}`, import.meta.url)) } },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.test.{js,jsx}'],
    setupFiles: ['tests/setup.js'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: [`${APP_DIR}/utils/**`, `${APP_DIR}/services/**`, `${APP_DIR}/hooks/**`, `${APP_DIR}/context/**`, `${APP_DIR}/pages/Dashboard.jsx`, `${APP_DIR}/pages/Profile.jsx`, `${APP_DIR}/components/charts/**`, `${APP_DIR}/components/ui/**`],
      reporter: ['text', 'html'],
    },
  },
})
