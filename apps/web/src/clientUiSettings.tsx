import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE_ID,
  getUi,
  isClientLocale,
  type ClientLocale,
  type UiStrings,
} from "./locales/index.js";
import {
  applyThemePreference,
  readThemePreference,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from "./themePreference";

const LOCALE_KEY = "qr-client-locale";
const MANUAL_QR_KEY = "qr-client-manual-qr";

function readLocale(): ClientLocale {
  try {
    const raw = localStorage.getItem(LOCALE_KEY);
    if (raw && isClientLocale(raw)) {
      return raw;
    }
  } catch {
    /* private browsing */
  }
  return DEFAULT_LOCALE_ID;
}

function readManualQr(): boolean {
  try {
    const raw = localStorage.getItem(MANUAL_QR_KEY);
    if (raw === null) {
      return true;
    }
    return raw === "1";
  } catch {
    return true;
  }
}

function syncDocumentLocale(locale: ClientLocale): void {
  document.documentElement.lang = locale;
  document.title = getUi(locale).appTitle;
}

type ClientUiSettingsContextValue = {
  locale: ClientLocale;
  setLocale: (locale: ClientLocale) => void;
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
  manualQrEntry: boolean;
  setManualQrEntry: (on: boolean) => void;
  toggleManualQrEntry: () => void;
  ui: UiStrings;
};

const ClientUiSettingsContext = createContext<ClientUiSettingsContextValue | null>(null);

export function ClientUiSettingsProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<ClientLocale>(readLocale);
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(readThemePreference);
  const [manualQrEntry, setManualQrEntryState] = useState(readManualQr);

  useEffect(() => {
    syncDocumentLocale(locale);
  }, [locale]);

  useEffect(() => {
    applyThemePreference(themePreference);
  }, [themePreference]);

  useEffect(() => {
    if (themePreference !== "system") {
      return;
    }
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      applyThemePreference("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [themePreference]);

  const setThemePreference = useCallback((next: ThemePreference) => {
    setThemePreferenceState(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* private browsing */
    }
    applyThemePreference(next);
  }, []);

  const setLocale = useCallback((next: ClientLocale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_KEY, next);
    } catch {
      /* private browsing */
    }
    syncDocumentLocale(next);
  }, []);

  const setManualQrEntry = useCallback((on: boolean) => {
    setManualQrEntryState(on);
    try {
      localStorage.setItem(MANUAL_QR_KEY, on ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, []);

  const toggleManualQrEntry = useCallback(() => {
    setManualQrEntryState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(MANUAL_QR_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      themePreference,
      setThemePreference,
      manualQrEntry,
      setManualQrEntry,
      toggleManualQrEntry,
      ui: getUi(locale),
    }),
    [
      locale,
      themePreference,
      manualQrEntry,
      setLocale,
      setThemePreference,
      setManualQrEntry,
      toggleManualQrEntry,
    ],
  );

  return (
    <ClientUiSettingsContext.Provider value={value}>{children}</ClientUiSettingsContext.Provider>
  );
}

export function useClientUiSettings(): ClientUiSettingsContextValue {
  const ctx = useContext(ClientUiSettingsContext);
  if (!ctx) {
    throw new Error("useClientUiSettings must be used within ClientUiSettingsProvider");
  }
  return ctx;
}

/** Shorthand for translated shell UI (not adventure YAML). */
export function useUi(): UiStrings {
  return useClientUiSettings().ui;
}