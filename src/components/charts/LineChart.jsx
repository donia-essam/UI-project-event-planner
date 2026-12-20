// Accessible SVG line chart. `data` is [{ month, count }].
export default function LineChart({ data, title, year }) {
  const maxCount = Math.max(1, ...data.map((item) => item.count))
  const total = data.reduce((sum, item) => sum + item.count, 0)
  const x = (index) => 40 + index * (400 / (data.length - 1))
  const y = (count) => 190 - (count / maxCount) * 160
  const points = data.map((item, index) => `${x(index)},${y(item.count)}`).join(' ')

  return (
    <svg viewBox="0 0 480 235" className="w-full" role="img" aria-labelledby="line-title line-desc">
      <title id="line-title">{title}</title>
      <desc id="line-desc">The chart shows {total} attending events across the twelve months of {year}.</desc>
      {[30, 70, 110, 150, 190].map((line) => (
        <line key={line} x1="40" y1={line} x2="440" y2={line} stroke="#A6BCC9" strokeDasharray="4 5" />
      ))}
      <polyline points={points} fill="none" stroke="#3E4B8E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((item, index) => (
        <g key={item.month}>
          <circle cx={x(index)} cy={y(item.count)} r="4.5" fill="#D28B43"><title>{`${item.month}: ${item.count}`}</title></circle>
          <text x={x(index)} y="215" textAnchor="middle" fontSize="10" fill="currentColor">{item.month}</text>
        </g>
      ))}
    </svg>
  )
}
