import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export function useKeyboardShortcuts() {
  const navigate = useNavigate();
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    let waitingForG = false;
    let timer;
    const targets = { h: "/", e: "/events", d: "/dashboard", i: "/itinerary", p: "/profile" };

    const onKey = (e) => {
      const el = e.target;
      const typing =
        el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

      if (waitingForG) {
        waitingForG = false;
        clearTimeout(timer);
        if (targets[e.key]) {
          e.preventDefault();
          navigate(targets[e.key]);
        }
        return;
      }

      if (e.key === "/") {
        const search = document.querySelector('input[type="search"]');
        if (search) {
          e.preventDefault();
          search.focus();
        }
      } else if (e.key === "n") {
        navigate("/events/new");
      } else if (e.key === "g") {
        waitingForG = true;
        timer = setTimeout(() => (waitingForG = false), 1000);
      } else if (e.key === "?") {
        setHelpOpen(true);
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      clearTimeout(timer);
    };
  }, [navigate]);

  return { helpOpen, closeHelp: () => setHelpOpen(false) };
}