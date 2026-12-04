import { Link } from 'react-router-dom'

// Converted from the Phase 2 footer. Internal links use <Link> so the
// page doesn't reload; these policy pages don't exist yet, so they point home.
export default function Footer() {
  return (
    <footer className="bg-plum py-10 text-canvas">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 text-sm sm:px-8 md:flex-row md:items-center md:justify-between">
        <p>&copy; 2026 EventPulse. SW 302 Project</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 underline">
          <Link to="/" className="focus-visible:outline-sand">Privacy Policy</Link>
          <Link to="/" className="focus-visible:outline-sand">Terms of Service</Link>
          <Link to="/" className="focus-visible:outline-sand">Accessibility Statement</Link>
        </div>
      </div>
    </footer>
  )
}
