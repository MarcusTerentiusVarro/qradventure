import { registerSW } from "virtual:pwa-register";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { DEFAULT_LOCALE_ID, getUi, isClientLocale } from "./locales/index.js";
import { applyThemePreference, readThemePreference } from "./themePreference";

registerSW({ immediate: true });

try {
  const stored = localStorage.getItem("qr-client-locale");
  const locale = stored && isClientLocale(stored) ? stored : DEFAULT_LOCALE_ID;
  document.documentElement.lang = locale;
  document.title = getUi(locale).appTitle;
} catch {
  /* ignore */
}

try {
  applyThemePreference(readThemePreference());
} catch {
  /* ignore */
}

try {
  const developerMode = localStorage.getItem("qr-client-developer-mode") === "1";
  document.documentElement.classList.toggle("client-developer-mode", developerMode);
  document.documentElement.classList.toggle("client-player-mode", !developerMode);
} catch {
  document.documentElement.classList.add("client-player-mode");
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);