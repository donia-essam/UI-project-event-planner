import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { EventsProvider } from "./context/EventsContext";

// BrowserRouter wraps the whole app so every component can use
// <Link>, <NavLink>, useLocation, useParams, etc.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* useTransitions={false}: URL changes update the page right away, so a search
        box that reads its value from the URL (Explore) never lags or jumps. */}
    <BrowserRouter useTransitions={false}>
      <ThemeProvider>
        <AuthProvider>
          <EventsProvider>
            <App />
          </EventsProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
