import { useEffect, useMemo, useState } from "react";
import { useClientUiSettings } from "./clientUiSettings";
import {
  ensureCardThemePackLoaded,
  readCardThemeDecorPaths,
  unloadCardThemePack,
} from "./cardThemeStyles";
import { resolveEffectiveTheme } from "./themePreference";

export type CardThemeDecor = {
  header: string;
  ribbon: string;
};

export function useCardThemePack(pack: string): {
  ready: boolean;
  error: string | null;
  decor: CardThemeDecor;
} {
  const { themePreference } = useClientUiSettings();
  const effectiveTheme = useMemo(
    () => resolveEffectiveTheme(themePreference),
    [themePreference],
  );
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decor, setDecor] = useState<CardThemeDecor>({ header: "", ribbon: "" });

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    setError(null);

    void (async () => {
      try {
        await ensureCardThemePackLoaded(pack);
        if (cancelled) {
          return;
        }
        document.documentElement.dataset.themePack = pack;
        setReady(true);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
      }
    })();

    return () => {
      cancelled = true;
      unloadCardThemePack();
    };
  }, [pack]);

  useEffect(() => {
    if (!ready) {
      return;
    }
    const paths = readCardThemeDecorPaths();
    setDecor(paths);
  }, [ready, effectiveTheme]);

  return { ready, error, decor };
}