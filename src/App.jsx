import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./pages/NotFound";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import Modal from "./components/ui/Modal";
import ActionToast from "./components/ui/ActionToast";

const Home = lazy(() => import("./pages/Home"));
const Explore = lazy(() => import("./pages/Explore"));
const EventDetail = lazy(() => import("./pages/EventDetail"));
const EventForm = lazy(() => import("./pages/EventForm"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Itinerary = lazy(() => import("./pages/Itinerary"));
const Profile = lazy(() => import("./pages/Profile"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));

export default function App() {
  const { helpOpen, closeHelp } = useKeyboardShortcuts();

  return (
    <>
      <Suspense fallback={<p role="status" className="mx-auto max-w-7xl p-6">Loading page…</p>}>
        <Routes>
          {/* Parent route with no path: Layout (navbar + footer) wraps every page below. */}
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/events" element={<Explore />} />
            <Route
              path="/events/new"
              element={
                <ProtectedRoute>
                  <EventForm />
                </ProtectedRoute>
              }
            />
            <Route path="/events/:id" element={<EventDetail />} />
            <Route
              path="/events/:id/edit"
              element={
                <ProtectedRoute>
                  <EventForm />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/itinerary"
              element={
                <ProtectedRoute>
                  <Itinerary />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Catch-all: any URL that matched nothing above */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
      <ActionToast />

      <Modal open={helpOpen} title="Keyboard shortcuts" onClose={closeHelp}>
        <ul className="space-y-2 text-sm">
          <li><kbd className="font-bold">/</kbd> focus search</li>
          <li><kbd className="font-bold">n</kbd> add a new event</li>
          <li><kbd className="font-bold">g</kbd> then <kbd className="font-bold">h / e / d / i / p</kbd> go to Home / Explore / Dashboard / Itinerary / Profile</li>
          <li><kbd className="font-bold">?</kbd> show this help</li>
          <li><kbd className="font-bold">Esc</kbd> close this window</li>
        </ul>
      </Modal>
    </>
  );
}