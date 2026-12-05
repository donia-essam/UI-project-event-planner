import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Explore from './pages/Explore'
import EventDetail from './pages/EventDetail'
import EventForm from './pages/EventForm'
import Dashboard from './pages/Dashboard'
import Itinerary from './pages/Itinerary'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      {/* Parent route with no path: Layout (navbar + footer) wraps every page below. */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Explore />} />
        {/* /events/new is listed before /events/:id so "new" isn't read as an id
            (React Router ranks static segments higher anyway, this just reads clearer). */}
        <Route path="/events/new" element={<EventForm />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/events/:id/edit" element={<EventForm />} />

        {/* TODO (Sara): wrap these private routes in <ProtectedRoute> once auth is merged:
            /events/new, /events/:id/edit, /dashboard, /itinerary, /profile */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/itinerary" element={<Itinerary />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Catch-all: any URL that matched nothing above */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
