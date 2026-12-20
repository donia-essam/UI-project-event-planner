import { useEffect } from "react";
import { useEvents } from "../../context/EventsContext";

export default function ActionToast() {
  const { actionError, dismissActionError } = useEvents();

  useEffect(() => {
    if (!actionError) return;
    const timer = setTimeout(dismissActionError, 6000);
    return () => clearTimeout(timer);
  }, [actionError]);

  if (!actionError) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-lg border-2 border-red-700 bg-white p-4 text-red-700 shadow-lg dark:border-red-300 dark:bg-sand dark:text-red-300"
    >
      <p className="flex-1 text-sm font-bold">{actionError}</p>
      <button type="button" onClick={dismissActionError} className="text-sm font-bold underline">
        Dismiss
      </button>
    </div>
  );
}