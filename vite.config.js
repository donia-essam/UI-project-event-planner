import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// react() handles JSX + fast refresh; tailwindcss() builds our utility
// classes locally at build time (no CDN script in the page).
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
