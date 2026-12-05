// TEMPORARY: replace with the teammate's real version, then delete this file.
// Sama's real useEvents also saves to localStorage; this one keeps state in memory only.
import { useState } from 'react'
import sampleEvents from './sampleEvents.json'

// Adds the id if missing, removes it if present.
function toggleId(list, id) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}

export function useEvents() {
  const [events] = useState(sampleEvents)
  const [saved, setSaved] = useState([])         // ids the user bookmarked
  const [attending, setAttending] = useState([]) // ids the user is going to
  const [itinerary, setItinerary] = useState([]) // ids placed on the day plan

  function getEvent(id) {
    return events.find((e) => e.id === id)
  }

  function toggleSaved(id) {
    setSaved((prev) => toggleId(prev, id))
  }

  function toggleAttending(id) {
    setAttending((prev) => toggleId(prev, id))
  }

  // Adds only (never removes), so calling it twice is harmless.
  function addToItinerary(id) {
    setItinerary((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  return { events, getEvent, saved, attending, itinerary, toggleSaved, toggleAttending, addToItinerary }
}
