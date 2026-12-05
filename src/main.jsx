import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { EventsProvider } from './context/EventsContext'

// BrowserRouter wraps the whole app so every component can use
// <Link>, <NavLink>, useLocation, useParams, etc.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <EventsProvider>
        <App />
      </EventsProvider>
    </BrowserRouter>
  </StrictMode>,
)
