import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "qr-client-developer-mode";

function readStored(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function persist(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
  } catch {
    /* private browsing */
  }
}

function syncDocumentClass(developerMode: boolean): void {
  document.documentElement.classList.toggle("client-developer-mode", developerMode);
  document.documentElement.classList.toggle("client-player-mode", !developerMode);
}

type ClientDeveloperModeContextValue = {
  developerMode: boolean;
  setDeveloperMode: (on: boolean) => void;
  toggleDeveloperMode: () => void;
};

const ClientDeveloperModeContext = createContext<ClientDeveloperModeContextValue | null>(null);

export function ClientDeveloperModeProvider({ children }: { children: ReactNode }) {
  const [developerMode, setDeveloperModeState] = useState(readStored);

  useEffect(() => {
    syncDocumentClass(developerMode);
  }, [developerMode]);

  const setDeveloperMode = useCallback((on: boolean) => {
    setDeveloperModeState(on);
    persist(on);
    syncDocumentClass(on);
  }, []);

  const toggleDeveloperMode = useCallback(() => {
    setDeveloperModeState((prev) => {
      const next = !prev;
      persist(next);
      syncDocumentClass(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ developerMode, setDeveloperMode, toggleDeveloperMode }),
    [developerMode, setDeveloperMode, toggleDeveloperMode],
  );

  return (
    <ClientDeveloperModeContext.Provider value={value}>
      {children}
    </ClientDeveloperModeContext.Provider>
  );
}

export function useClientDeveloperMode(): ClientDeveloperModeContextValue {
  const ctx = useContext(ClientDeveloperModeContext);
  if (!ctx) {
    throw new Error("useClientDeveloperMode must be used within ClientDeveloperModeProvider");
  }
  return ctx;
}