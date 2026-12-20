// Deployment verification: checks that the live site really serves the app.
// Usage:  node deployment/verify-deployment.mjs https://<user>.github.io/<repo>/
//    or:  LIVE_URL=https://... npm run verify:deployment
// Exits with code 1 if any check fails, so CI turns red.
const base = (process.argv[2] || process.env.LIVE_URL || '').replace(/\/?$/, '/')
if (base === '/') {
  console.error('Usage: node deployment/verify-deployment.mjs <live-url>')
  process.exit(2)
}

const checks = [
  { name: 'Home page responds 200 and loads the app shell', path: '', expectHtml: ['<div id="root">', 'EventPulse'] },
  { name: 'Mock API seed data (events.json) is published', path: 'data/events.json', expectJson: (d) => Array.isArray(d) && d.length > 20 },
  { name: 'Favicon is published', path: 'favicon.svg' },
  { name: 'Deep link /dashboard is served (SPA fallback)', path: 'dashboard', expectHtml: ['<div id="root">'], allow404: true },
]

async function fetchWithRetry(url, tries = 6) {
  let last
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { redirect: 'follow' })
      if (res.ok || res.status === 404) return res
      last = new Error(`HTTP ${res.status}`)
    } catch (err) { last = err }
    await new Promise((r) => setTimeout(r, 5000 * i)) // Pages can take a minute to go live
  }
  throw last
}

let failed = 0
console.log(`Verifying ${base}\n`)
for (const check of checks) {
  const url = base + check.path
  try {
    const res = await fetchWithRetry(url)
    const okStatus = res.ok || (check.allow404 && res.status === 404)
    if (!okStatus) throw new Error(`HTTP ${res.status}`)
    if (check.expectHtml) {
      const html = await res.text()
      for (const needle of check.expectHtml) if (!html.includes(needle)) throw new Error(`missing "${needle}"`)
    }
    if (check.expectJson && !check.expectJson(await res.json())) throw new Error('unexpected JSON content')
    console.log(`PASS  ${check.name}  (${url})`)
  } catch (err) {
    failed++
    console.log(`FAIL  ${check.name}  (${url}) -> ${err.message}`)
  }
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll deployment checks passed')
process.exit(failed ? 1 : 0)
