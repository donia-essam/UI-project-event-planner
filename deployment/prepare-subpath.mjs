// Runs ONLY inside the GitHub Actions runner before the Pages build. It adapts
// two lines so the app works under https://<user>.github.io/<repo>/ without
// anyone editing teammates' source files in the repository.
// Fails loudly if those lines were changed, so a broken deploy is never silent.
import { readFileSync, writeFileSync } from 'node:fs'

const edits = [
  ['src/main.jsx', '<BrowserRouter>', '<BrowserRouter basename={import.meta.env.BASE_URL.replace(/\\/$/, "")}>'],
  ['src/services/eventsService.js', 'fetch("/data/events.json")', 'fetch(`${import.meta.env.BASE_URL}data/events.json`)'],
]
for (const [file, from, to] of edits) {
  const text = readFileSync(file, 'utf8')
  if (!text.includes(from)) { console.error(`Cannot patch ${file}: "${from}" not found`); process.exit(1) }
  writeFileSync(file, text.replace(from, to))
  console.log(`patched ${file}`)
}
