import { categoryLabel } from '../../utils/format'
import { colorForCategory } from '../../utils/dashboardStats'

// Accessible SVG donut chart with a legend. `slices` comes from donutSlices().
export default function DonutChart({ slices, total }) {
  return (
    <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
      <svg viewBox="0 0 36 36" className="h-44 w-44 shrink-0 -rotate-90" role="img" aria-labelledby="donut-title donut-desc">
        <title id="donut-title">Saved events by category</title>
        <desc id="donut-desc">A donut chart showing {total} saved events in {slices.length} categories.</desc>
        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E8E2DC" strokeWidth="5" />
        {slices.map((slice) => (
          <circle
            key={slice.id}
            cx="18" cy="18" r="15.915" fill="none"
            stroke={colorForCategory(slice.id)} strokeWidth="5"
            strokeDasharray={`${slice.percentage} ${100 - slice.percentage}`}
            strokeDashoffset={-slice.offset}
          />
        ))}
      </svg>
      <ul className="w-full space-y-3">
        {slices.map((slice) => (
          <li key={slice.id} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colorForCategory(slice.id) }} />
              {categoryLabel(slice.id)}
            </span>
            <span className="font-bold">{slice.count} ({Math.round(slice.percentage)}%)</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
