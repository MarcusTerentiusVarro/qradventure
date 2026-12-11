import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getStudioUi, type StudioLocale, type StudioUi } from "./studioUi";

const LOCALE_KEY = "qr-studio-locale";

function readLocale(): StudioLocale {
  try {
    const raw = localStorage.getItem(LOCALE_KEY);
    return raw === "en" ? "en" : "hu";
  } catch {
    return "hu";
  }
}

type StudioLocaleContextValue = {
  locale: StudioLocale;
  setLocale: (locale: StudioLocale) => void;
  ui: StudioUi;
};

const StudioLocaleContext = createContext<StudioLocaleContextValue | null>(null);

export function StudioLocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<StudioLocale>(readLocale);

  const setLocale = useCallback((next: StudioLocale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_KEY, next);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = next;
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      ui: getStudioUi(locale),
    }),
    [locale, setLocale],
  );

  return (
    <StudioLocaleContext.Provider value={value}>{children}</StudioLocaleContext.Provider>
  );
}

export function useStudioUi(): StudioUi {
  const ctx = useContext(StudioLocaleContext);
  if (!ctx) {
    throw new Error("useStudioUi must be used within StudioLocaleProvider");
  }
  return ctx.ui;
}

export function useStudioLocale(): Pick<StudioLocaleContextValue, "locale" | "setLocale"> {
  const ctx = useContext(StudioLocaleContext);
  if (!ctx) {
    throw new Error("useStudioLocale must be used within StudioLocaleProvider");
  }
  return { locale: ctx.locale, setLocale: ctx.setLocale };
}