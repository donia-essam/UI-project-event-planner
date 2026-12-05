export default function SelectField({
  id,
  label,
  value,
  onChange,
  error,
  options,
  required,
  placeholder = "Choose...",
  ...rest
}) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="block font-bold mb-1">
        {label}
        {required && " *"}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        aria-invalid={!!error}
        aria-describedby={error ? id + "-err" : undefined}
        className={`w-full rounded-lg border px-3 py-2 bg-white dark:bg-sand text-plum ${error ? "border-red-700 dark:border-red-300" : "border-mist"}`}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p
          id={id + "-err"}
          className="text-sm text-red-700 dark:text-red-300 mt-1"
        >
          {error}
        </p>
      )}
    </div>
  );
}
