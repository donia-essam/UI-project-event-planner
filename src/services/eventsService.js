// A browser mock REST endpoint with simulated latency and persistent data.
const storageKey = "ep_events";
const seedVersionKey = "ep_events_seed_version";
const seedVersion = "game-dev-meetup-1";
const endpoint = "https://eventpulse.local/events";
const wait = () => new Promise(resolve => setTimeout(resolve, 250));

function readStored() {
  const raw = localStorage.getItem(storageKey);
  if (raw === null) return null;
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error("Stored events could not be read.");
  return data;
}

function reply(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status, headers: { "Content-Type": "application/json" },
  });
}

async function mockFetch(request) {
  await wait();
  const id = new URL(request.url).pathname.split("/")[2];
  const events = readStored();
  if (request.method === "GET" && !id) {
    if (events !== null && localStorage.getItem(seedVersionKey) === seedVersion) return reply(events);
    const response = await fetch("/data/events.json");
    if (!response.ok) return events !== null ? reply(events) : reply({ message: "Could not load events." }, response.status);
    const seed = await response.json();
    if (!Array.isArray(seed)) return reply({ message: "Invalid event data." }, 500);
    const newEvent = seed.find(event => event.id === "cairo-game-dev-meetup");
    const merged = events === null ? seed : [...events];
    if (events !== null && newEvent && !merged.some(event => event.id === newEvent.id)) merged.push(newEvent);
    localStorage.setItem(storageKey, JSON.stringify(merged));
    localStorage.setItem(seedVersionKey, seedVersion);
    return reply(merged);
  }
  if (!events) return reply({ message: "Events are not loaded yet." }, 409);
  if (request.method === "GET" && id) {
    const event = events.find(item => item.id === decodeURIComponent(id));
    return event ? reply(event) : reply({ message: "Event was not found." }, 404);
  }
  let updated;
  let result;
  if (request.method === "POST" && !id) {
    result = await request.json();
    updated = [...events, result];
  } else if ((request.method === "PUT" || request.method === "DELETE") && id) {
    const eventId = decodeURIComponent(id);
    if (!events.some(event => event.id === eventId)) return reply({ message: "Event was not found." }, 404);
    if (request.method === "PUT") {
      const changes = await request.json();
      updated = events.map(event => event.id === eventId ? { ...event, ...changes, id: eventId } : event);
    } else updated = events.filter(event => event.id !== eventId);
    result = updated;
  } else return reply({ message: "Method not allowed." }, 405);
  localStorage.setItem(storageKey, JSON.stringify(updated));
  return reply(result, request.method === "POST" ? 201 : 200);
}

async function requestEvents(method, id, body) {
  const url = id ? `${endpoint}/${encodeURIComponent(id)}` : endpoint;
  const request = new Request(url, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } }),
  });
  const response = await mockFetch(request);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "The event request failed.");
  return data;
}

export const listEvents = () => requestEvents("GET");
export const getStoredEvent = id => requestEvents("GET", id);
export const createEvent = event => requestEvents("POST", null, event);
export const changeEvent = (id, changes) => requestEvents("PUT", id, changes);
export const deleteStoredEvent = id => requestEvents("DELETE", id);
