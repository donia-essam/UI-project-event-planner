// Accessible SVG bar chart. `data` is [{ month, amount }].
export default function BarChart({ data, title, year }) {
  const max = Math.max(1, ...data.map((item) => item.amount))
  const total = data.reduce((sum, item) => sum + item.amount, 0)
  const slot = 400 / data.length

  return (
    <svg viewBox="0 0 480 235" className="w-full" role="img" aria-labelledby="bar-title bar-desc">
      <title id="bar-title">{title}</title>
      <desc id="bar-desc">The chart shows ${total} spent on paid events across the twelve months of {year}.</desc>
      {[30, 70, 110, 150, 190].map((line) => (
        <line key={line} x1="40" y1={line} x2="440" y2={line} stroke="#A6BCC9" strokeDasharray="4 5" />
      ))}
      {data.map((item, index) => {
        const height = (item.amount / max) * 160
        return (
          <g key={item.month}>
            <rect x={40 + index * slot + 5} y={190 - height} width={slot - 10} height={height} rx="3" fill="#2D806D">
              <title>{`${item.month}: $${item.amount}`}</title>
            </rect>
            <text x={40 + index * slot + slot / 2} y="215" textAnchor="middle" fontSize="10" fill="currentColor">{item.month}</text>
          </g>
        )
      })}
    </svg>
  )
}
