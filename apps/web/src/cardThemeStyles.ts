import {
  cardThemeAppearanceHref,
  cardThemeLayoutHref,
} from "@qr-adventure/engine";

const CARD_THEME_LINK_IDS = {
  layout: "card-theme-layout",
  light: "card-theme-light",
  dark: "card-theme-dark",
} as const;

export function linkStylesheet(id: string, href: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    let settled = false;
    const finish = (ok: boolean, err?: Error) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      link!.removeEventListener("load", onLoad);
      link!.removeEventListener("error", onErr);
      if (ok) {
        resolve();
      } else {
        reject(err ?? new Error(`Failed to load ${href}`));
      }
    };
    const onLoad = () => finish(true);
    const onErr = () => finish(false);
    const timer = window.setTimeout(() => {
      try {
        finish(Boolean(link!.sheet));
      } catch {
        finish(true);
      }
    }, 8000);
    link.addEventListener("load", onLoad);
    link.addEventListener("error", onErr);
    if (link.getAttribute("href") === href) {
      try {
        if (link.sheet) {
          finish(true);
          return;
        }
      } catch {
        finish(true);
        return;
      }
    }
    link.href = href;
  });
}

export async function ensureCardThemePackLoaded(pack: string): Promise<void> {
  await linkStylesheet(CARD_THEME_LINK_IDS.layout, cardThemeLayoutHref(pack));
  await linkStylesheet(CARD_THEME_LINK_IDS.light, cardThemeAppearanceHref(pack, "light"));
  await linkStylesheet(CARD_THEME_LINK_IDS.dark, cardThemeAppearanceHref(pack, "dark"));
}

export function unloadCardThemePack(): void {
  for (const id of Object.values(CARD_THEME_LINK_IDS)) {
    document.getElementById(id)?.remove();
  }
  delete document.documentElement.dataset.themePack;
}

export function readCardThemeDecorPaths(): { header: string; ribbon: string } {
  const style = getComputedStyle(document.documentElement);
  return {
    header: style.getPropertyValue("--decor-header-bar").trim(),
    ribbon: style.getPropertyValue("--decor-ribbon-type").trim(),
  };
}