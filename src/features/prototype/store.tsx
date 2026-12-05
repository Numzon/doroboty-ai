import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePostHog } from "@posthog/react";
import { currentPerson, initialState, transition, type Action, type State } from "./model";
import { parseState, readState, saveState, STORAGE_KEY, type StoragePort } from "./storage";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function useStore() {
  const [loaded] = useState(() => readState(browserStorage()));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(loaded.blocked);
  const [original, setOriginal] = useState(loaded.original);
  // Another tab wrote the save: stop saving here until the person picks which data to keep.
  const [conflict, setConflict] = useState(false);
  const latest = useRef(state);
  const posthog = usePostHog();
  const identifiedPersonId = useRef<string | null>(null);
  const activePerson = currentPerson(state);

  useEffect(() => {
    if (!activePerson) {
      if (identifiedPersonId.current !== null) {
        posthog?.reset();
        identifiedPersonId.current = null;
      }
      return;
    }

    if (identifiedPersonId.current === activePerson.id) return;

    // Reset before identifying a different prototype person so their sessions stay separate.
    if (identifiedPersonId.current !== null) posthog?.reset();

    // `person.id` is the persisted prototype primary key; name is a person property, not an event property.
    posthog?.identify(activePerson.id, { name: activePerson.name, role: activePerson.role });
    identifiedPersonId.current = activePerson.id;
  }, [activePerson, posthog]);

  function commit(next: State, replace = false) {
    latest.current = next;
    setState(next);
    setError("");
    if ((blocked || conflict) && !replace) return;
    try {
      saveState(browserStorage(), next);
      setIssue("");
      if (replace) {
        setBlocked(false);
        setConflict(false);
      }
    } catch (e) {
      setIssue((e as Error).message);
    }
  }
  function run(action: Action) {
    try {
      commit(transition(latest.current, action));
      return true;
    } catch (e) {
      setError(
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : "Sprawdź poprawność i długość wprowadzonych danych.",
      );
      return false;
    }
  }
  function importState(raw: string) {
    try {
      const next = parseState(raw);
      commit(next, true);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);
  useEffect(() => {
    // Fires only for writes from other tabs; key null means the site's storage was cleared.
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) setConflict(true);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return {
    state,
    issue,
    error,
    blocked,
    conflict,
    original,
    run,
    importState,
    clearError: () => setError(""),
    reset: () => commit(initialState(), true),
    loadOtherTab: () => {
      const next = readState(browserStorage());
      latest.current = next.state;
      setState(next.state);
      setIssue(next.issue);
      setBlocked(next.blocked);
      setOriginal(next.original);
      setConflict(false);
    },
    keepThisTab: () => commit(latest.current, true),
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function PrototypeProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePrototype() {
  const store = useContext(Context);
  if (!store) throw new Error("PrototypeProvider is required");
  return store;
}
