import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as eventService from "../services/eventsService";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAuth } from "./AuthContext";
import { todayISO } from "../utils/format";

const EventsContext = createContext(null);

const EMPTY_USER_DATA = {
  saved: [],
  attending: [],
  itinerary: [],
  purchases: [],
  profile: {
    name: "",
    homeCity: "Cairo",
    favoriteCategories: [],
  },
};

function makeId(title) {
  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "event"}-${Date.now()}`;
}

function toggleId(list, id) {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export function EventsProvider({ children }) {
  const { user, updateProfile: updateAuthProfile } = useAuth();
  const userEmail = user?.email || "guest";
  const userStorageKey = `ep_user_${userEmail}`;

  const [events, setEvents] = useState([]);
  const [userData, setUserData] = useLocalStorage(
    userStorageKey,
    EMPTY_USER_DATA,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  function retryEvents() { setReload(value => value + 1); }

  useEffect(() => {
    let cancelled = false;
    async function loadEvents() {
      setLoading(true);
      setError("");
      try {
        const data = await eventService.listEvents();
        if (!cancelled) setEvents(data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load events.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadEvents();
    return () => {
      cancelled = true;
    };
  }, [reload]);

  // Keep lists safe if an older saved value does not contain every property yet.
  const saved = userData.saved || [];
  const attending = userData.attending || [];
  const itinerary = userData.itinerary || [];
  const purchases = userData.purchases || [];
  const profile = userData.profile || EMPTY_USER_DATA.profile;

  function getEvent(id) {
    return events.find((event) => event.id === id);
  }

  async function addEvent(newEvent) {
    const eventWithId = {
      ...newEvent,
      id: newEvent.id || makeId(newEvent.title || "event"),
    };
    await eventService.createEvent(eventWithId);
    setEvents(previous => [...previous, eventWithId]);
    return eventWithId;
  }

  async function updateEvent(id, changes) {
    const updated = await eventService.changeEvent(id, changes);
    setEvents(updated);
  }

  async function deleteEvent(id) {
    const updated = await eventService.deleteStoredEvent(id);
    setEvents(updated);
    setUserData((previous) => ({
      ...previous,
      saved: (previous.saved || []).filter((item) => item !== id),
      attending: (previous.attending || []).filter((item) => item !== id),
      itinerary: (previous.itinerary || []).filter((item) => item !== id),
      purchases: (previous.purchases || []).filter(
        (purchase) => purchase.id !== id,
      ),
    }));
  }

  function toggleSaved(id) {
    setUserData((previous) => ({
      ...previous,
      saved: toggleId(previous.saved || [], id),
    }));
  }

  function toggleAttending(id) {
    const alreadyAttending = attending.includes(id);
    const event = getEvent(id);

    setUserData((previous) => {
      const nextAttending = toggleId(previous.attending || [], id);
      let nextPurchases = previous.purchases || [];

      if (alreadyAttending) {
        nextPurchases = nextPurchases.filter((purchase) => purchase.id !== id);
      } else if (event && event.price > 0) {
        nextPurchases = [
          ...nextPurchases,
          {
            id,
            amount: Number(event.price),
            date: todayISO(),
          },
        ];
      }

      return {
        ...previous,
        attending: nextAttending,
        purchases: nextPurchases,
      };
    });
  }

  function addToItinerary(id) {
    setUserData((previous) => ({
      ...previous,
      itinerary: (previous.itinerary || []).includes(id)
        ? previous.itinerary || []
        : [...(previous.itinerary || []), id],
    }));
  }

  function removeFromItinerary(id) {
    setUserData((previous) => ({
      ...previous,
      itinerary: (previous.itinerary || []).filter((item) => item !== id),
    }));
  }

  function moveInItinerary(id, direction) {
    setUserData((previous) => {
      const list = [...(previous.itinerary || [])];
      const currentIndex = list.indexOf(id);
      const nextIndex =
        direction === "up" ? currentIndex - 1 : currentIndex + 1;

      if (currentIndex < 0 || nextIndex < 0 || nextIndex >= list.length)
        return previous;
      [list[currentIndex], list[nextIndex]] = [
        list[nextIndex],
        list[currentIndex],
      ];
      return { ...previous, itinerary: list };
    });
  }

  function updateProfile(changes) {
    if (typeof updateAuthProfile === "function") updateAuthProfile(changes);
    setUserData((previous) => ({
      ...previous,
      profile: { ...(previous.profile || EMPTY_USER_DATA.profile), ...changes },
    }));
  }

  const value = useMemo(
    () => ({
      events,
      loading,
      error,
      retryEvents,
      getEvent,
      addEvent,
      updateEvent,
      deleteEvent,
      saved,
      attending,
      itinerary,
      purchases,
      profile,
      user,
      toggleSaved,
      toggleAttending,
      addToItinerary,
      removeFromItinerary,
      moveInItinerary,
      updateProfile,
    }),
    [events, loading, error, saved, attending, itinerary, purchases, profile, user],
  );

  return (
    <EventsContext.Provider value={value}>{children}</EventsContext.Provider>
  );
}

export function useEvents() {
  const context = useContext(EventsContext);
  if (!context) {
    throw new Error("useEvents must be used inside EventsProvider");
  }
  return context;
}
