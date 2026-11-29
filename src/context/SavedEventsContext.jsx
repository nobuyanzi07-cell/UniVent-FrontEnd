import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getSavedEvents, saveEvent, unsaveEvent } from "../services/savedApi.js";
import { useAuth } from "./AuthContext.jsx";

const SavedEventsContext = createContext(null);

const sameId = (a, b) => String(a) === String(b);

// Saved events belong to the logged-in user and live on the server.
export function SavedEventsProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const userId = user?.id ?? null;

  // Remember whose list this is, so one person's saves never show for another.
  const [store, setStore] = useState({ userId: null, events: [] });
  const saved = userId !== null && store.userId === userId ? store.events : [];

  useEffect(() => {
    if (userId === null) return undefined;
    let cancelled = false;
    getSavedEvents()
      .then((events) => {
        if (!cancelled) setStore({ userId, events });
      })
      .catch(() => {
        // Keep whatever we have; the next page load tries again.
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const isSaved = useCallback((id) => saved.some((e) => sameId(e.id, id)), [saved]);

  const updateList = useCallback(
    (change) =>
      setStore((prev) => ({
        userId,
        events: change(prev.userId === userId ? prev.events : []),
      })),
    [userId]
  );

  const toggleSaved = useCallback(
    async (event) => {
      if (userId === null) {
        navigate("/auth", { state: { from: location.pathname } });
        return;
      }
      const already = saved.some((e) => sameId(e.id, event.id));
      const add = (list) => (list.some((e) => sameId(e.id, event.id)) ? list : [...list, event]);
      const remove = (list) => list.filter((e) => !sameId(e.id, event.id));

      updateList(already ? remove : add); // update the screen first
      try {
        if (already) await unsaveEvent(event.id);
        else await saveEvent(event.id);
      } catch {
        updateList(already ? add : remove); // the server said no: undo
      }
    },
    [userId, saved, updateList, navigate, location.pathname]
  );

  // For when the event itself was deleted: just drop it from the screen.
  const forgetSaved = useCallback(
    (id) => updateList((list) => list.filter((e) => !sameId(e.id, id))),
    [updateList]
  );

  const value = useMemo(
    () => ({ saved, isSaved, toggleSaved, forgetSaved }),
    [saved, isSaved, toggleSaved, forgetSaved]
  );

  return (
    <SavedEventsContext.Provider value={value}>
      {children}
    </SavedEventsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSavedEvents() {
  const ctx = useContext(SavedEventsContext);
  if (!ctx) {
    throw new Error("useSavedEvents must be used within SavedEventsProvider");
  }
  return ctx;
}
