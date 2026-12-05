export default function StatCard({ label, value, hint, icon }) {
  return (
    <article className="rounded-2xl border-2 border-brand bg-white p-5 text-plum shadow-sm dark:bg-slate-900 dark:text-slate-100">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-brand">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold">{value}</p>
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-full bg-sand text-2xl" aria-hidden="true">
          {icon}
        </span>
      </div>
      {hint && <p className="mt-3 text-sm opacity-75">{hint}</p>}
    </article>
  )
}
