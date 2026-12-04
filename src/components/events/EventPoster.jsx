import { categoryLabel } from '../../utils/format'

// Shows the event's image if it has one; otherwise draws the Phase 2
// "sun behind a skyline" poster so every event still gets artwork.
// className sets the size, because Home and EventDetail use different heights.
export default function EventPoster({ event, className }) {
  if (event.image) {
    return <img src={event.image} alt={`Poster for ${event.title}`} className={`object-cover ${className}`} />
  }

  // "2026-12-11" -> "11.12", like the "13.11" caption on the Phase 2 poster
  const day = event.date.slice(8, 10)
  const month = event.date.slice(5, 7)

  return (
    <svg className={className} viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Event poster for ${event.title}`}>
      <rect width="800" height="400" fill="#3D1534" />
      <circle cx="560" cy="250" r="150" fill="#F6E0B6" />
      <path d="M300 300h80v-50h60v-60h70v80h60v-40h80v50h150v120H300z" fill="#3E4B8E" />
      <path d="M300 340h500M300 365h500M300 390h500" stroke="#A6BCC9" strokeWidth="2" />
      <text x="50" y="90" fill="#F6E0B6" fontFamily="DM Sans, sans-serif" fontSize="20" fontWeight="700" letterSpacing="3">
        {categoryLabel(event.category).toUpperCase()} &#183; {day}.{month}
      </text>
    </svg>
  )
}
