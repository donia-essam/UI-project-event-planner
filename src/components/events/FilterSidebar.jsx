const categories = [
  ["music", "Music"],
  ["arts", "Arts & culture"],
  ["food", "Food & drink"],
  ["sports", "Sports & outdoors"],
  ["tech", "Tech"],
];

const cities = ["", "Cairo", "Giza", "Alexandria"];

function FieldLabel({ children }) {
  return <span className="block text-sm font-bold text-plum">{children}</span>;
}

export default function FilterSidebar({ filters, onChange, counts = {}, open = false, onClose }) {
  const change = (key, value) => onChange({ ...filters, [key]: value });
  const panel = prefix => (
    <div className="space-y-5 rounded-xl border border-mist/70 bg-white dark:bg-sand p-5">
      <div className="flex items-center justify-between border-b border-mist/50 pb-4">
        <h2 className="font-bold">Filters</h2>
        <button type="button" onClick={() => onChange({ q: "", category: "", city: "", price: "any", from: "", to: "", sort: "date-asc" })} className="text-xs font-bold text-brand hover:underline">Reset</button>
      </div>

      <fieldset className="border-b border-mist/50 pb-5">
        <legend><FieldLabel>When</FieldLabel></legend>
        <label className="mt-3 block text-xs text-plum/60" htmlFor={`${prefix}filter-from`}>From</label>
        <input id={`${prefix}filter-from`} type="date" value={filters.from} onChange={e => change("from", e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-mist bg-canvas px-3 text-sm" />
        <label className="mt-3 block text-xs text-plum/60" htmlFor={`${prefix}filter-to`}>To</label>
        <input id={`${prefix}filter-to`} type="date" value={filters.to} onChange={e => change("to", e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-mist bg-canvas px-3 text-sm" />
      </fieldset>

      <fieldset className="border-b border-mist/50 pb-5">
        <legend><FieldLabel>Category</FieldLabel></legend>
        <div className="mt-3 space-y-3">
          {categories.map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" checked={filters.category === value} onChange={() => change("category", filters.category === value ? "" : value)} className="h-4 w-4 accent-brand" />
              <span className="flex-1">{label}</span><span className="text-xs text-plum/55">{counts[value] || 0}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-b border-mist/50 pb-5">
        <legend><FieldLabel>Price</FieldLabel></legend>
        <div className="mt-3 space-y-3">
          {[["any", "Any price"], ["free", "Free"], ["paid", "Paid"]].map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 text-sm"><input type="radio" name="event-price" value={value} checked={filters.price === value} onChange={() => change("price", value)} className="h-4 w-4 accent-brand" />{label}</label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${prefix}filter-city`}><FieldLabel>Location</FieldLabel></label>
        <select id={`${prefix}filter-city`} value={filters.city} onChange={e => change("city", e.target.value)} className="mt-2 min-h-10 w-full rounded-lg border border-mist bg-canvas px-3 text-sm">
          {cities.map(city => <option key={city || "all"} value={city}>{city || "All cities"}</option>)}
        </select>
      </div>
      {onClose ? <button type="button" onClick={onClose} className="min-h-11 w-full rounded-lg bg-brand px-4 text-sm font-bold text-white dark:text-canvas md:hidden">Show events</button> : null}
    </div>
  );

  return (
    <>
      <aside className="hidden self-start md:sticky md:top-5 md:block" aria-label="Event filters">{panel("desktop-")}</aside>
      {open ? (
        <div className="fixed inset-0 z-40 bg-plum/50 p-4 md:hidden" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose?.(); }}>
          <section className="ml-auto h-full max-w-sm overflow-y-auto rounded-2xl bg-canvas p-3" role="dialog" aria-modal="true" aria-labelledby="mobile-filter-heading">
            <div className="mb-3 flex items-center justify-between px-2"><h2 id="mobile-filter-heading" className="font-display text-2xl">Filter events</h2><button type="button" onClick={onClose} aria-label="Close filters" className="grid h-10 w-10 place-items-center rounded-lg text-brand">×</button></div>
            {panel("mobile-")}
          </section>
        </div>
      ) : null}
    </>
  );
}
