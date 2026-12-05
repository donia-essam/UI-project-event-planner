import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useEvents } from "../../context/EventsContext";

// One list drives both the desktop and the mobile menu, so they never drift apart.
const links = [
  { to: "/events", label: "Explore" },
  { to: "/itinerary", label: "Itinerary" },
  { to: "/dashboard", label: "Dashboard" },
];

// NavLink calls this with { isActive } so the current page looks different.
// (NavLink also adds aria-current="page" for screen readers by itself.)
function desktopLinkClass({ isActive }) {
  return isActive
    ? "font-bold text-brand underline underline-offset-4"
    : "text-brand hover:underline";
}

function mobileLinkClass({ isActive }) {
  return isActive
    ? "rounded bg-sand px-3 py-3 font-bold text-brand"
    : "rounded px-3 py-3 text-brand";
}

export default function Navbar() {
  const [open, setOpen] = useState(false); // is the mobile menu showing?
  const { user, logout } = useAuth();
  const { profile } = useEvents();
  const displayName = user?.name || profile.name;
  const navigate = useNavigate();

  function closeMenu() {
    setOpen(false);
  }

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/");
  }

  return (
    <header className="border-b border-mist">
      <nav
        className="relative mx-auto flex h-[88px] max-w-7xl items-center justify-between px-4 sm:px-8"
        aria-label="Main navigation"
      >
        <Link to="/" className="font-display text-3xl" onClick={closeMenu}>
          Event<span className="text-brand">Pulse</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={desktopLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* Desktop account area: guests see Login/Register, signed-in users see their name */}
          {user === null ? (
            <>
              {displayName && (
                <Link
                  to="/profile"
                  className="hidden font-medium hover:underline md:inline-block"
                >
                  {displayName}
                </Link>
              )}
              <Link
                to="/login"
                className="hidden rounded-lg border-2 border-brand px-5 py-2.5 font-medium text-brand md:inline-block"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="hidden rounded-lg bg-brand px-5 py-2.5 font-medium text-canvas md:inline-block"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="hidden items-center gap-4 md:flex">
              <Link to="/profile" className="font-medium hover:underline">
                {user.name}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border-2 border-brand px-5 py-2.5 font-medium text-brand"
              >
                Logout
              </button>
            </div>
          )}

          {/* Mobile menu button: aria-expanded tells screen readers if the menu is open */}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-brand md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              {open ? (
                <path d="M4 4l12 12M16 4L4 16" />
              ) : (
                <path d="M2 5h16M2 10h16M2 15h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu: only rendered while open */}
        {open && (
          <div
            id="mobile-menu"
            className="absolute right-4 top-20 z-40 flex w-48 flex-col gap-1 rounded-lg border-2 border-brand bg-canvas p-2 sm:right-8 md:hidden"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={mobileLinkClass}
                onClick={closeMenu}
              >
                {link.label}
              </NavLink>
            ))}
            {user === null ? (
              <>
                {displayName && (
                  <NavLink
                    to="/profile"
                    className={mobileLinkClass}
                    onClick={closeMenu}
                  >
                    {displayName}
                  </NavLink>
                )}
                <NavLink
                  to="/login"
                  className={mobileLinkClass}
                  onClick={closeMenu}
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className={mobileLinkClass}
                  onClick={closeMenu}
                >
                  Register
                </NavLink>
              </>
            ) : (
              <>
                <NavLink
                  to="/profile"
                  className={mobileLinkClass}
                  onClick={closeMenu}
                >
                  {user.name}
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded px-3 py-3 text-left text-brand"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
