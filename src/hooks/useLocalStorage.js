import { useCallback, useEffect, useState } from 'react'

// Read one value from localStorage. If it is missing or invalid, use initialValue.
function readValue(key, initialValue) {
  try {
    const savedValue = localStorage.getItem(key)
    return savedValue === null ? initialValue : JSON.parse(savedValue)
  } catch {
    return initialValue
  }
}

export function useLocalStorage(key, initialValue) {
  // We keep the key beside the value so changing users does not mix their data.
  const [stored, setStored] = useState(() => ({
    key,
    value: readValue(key, initialValue),
  }))

  // If the key changes (for example, after another user logs in), read that user's value.
  useEffect(() => {
    if (stored.key !== key) {
      setStored({ key, value: readValue(key, initialValue) })
    }
  }, [key, initialValue, stored.key])

  // Always return the value that belongs to the current key.
  const value = stored.key === key ? stored.value : readValue(key, initialValue)

  // This setter works like React's setState: it accepts a value or an updater function.
  const setValue = useCallback((newValue) => {
    setStored((previous) => {
      const currentValue = previous.key === key
        ? previous.value
        : readValue(key, initialValue)
      const nextValue = typeof newValue === 'function'
        ? newValue(currentValue)
        : newValue
      return { key, value: nextValue }
    })
  }, [key, initialValue])

  // Save only after the state for this key has been loaded.
  useEffect(() => {
    if (stored.key === key) {
      try {
        localStorage.setItem(key, JSON.stringify(stored.value))
      } catch {
        // The app can still work in memory if browser storage is unavailable.
      }
    }
  }, [key, stored])

  return [value, setValue]
}
