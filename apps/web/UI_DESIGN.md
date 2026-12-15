# Player app UI — design reference

This document describes the **client (player PWA)** look and feel: where styles live, which tokens to change, and how screens compose. It is meant for designers and front-end contributors who want to **redesign without hunting through the repo**.

**Scope:** `apps/web` (phone-first adventure player).  
**Out of scope:** **Studio** (`apps/studio`) uses a separate stylesheet (`apps/studio/src/studio.css`) and layout; only shared ideas (engine types) overlap.

**Companion doc:** [MOBILE_LAYOUT.md](./MOBILE_LAYOUT.md) — target devices, safe areas, touch targets.

---

## Design intent (current)

- **Parchment / tabletop fantasy:** warm tan background, cream panels, brown borders, burgundy primary actions.
- **Serif UI type** (Palatino / Georgia stack) — adventure *content* is YAML; shell chrome is translated in `uiStrings.ts`.
- **Single narrow column** (`max-width: 28rem`), fixed bottom **action bar** during play, sticky **top bar** with stats.
- **Light + dark themes:** default parchment look is **light**; **dark** reuses the same token names on `[data-theme="dark"]`. Players pick **Light**, **Dark**, or **System** (follows `prefers-color-scheme`, updates live).
- **Scene art** from adventures is shown with a light **sepia** filter for cohesion with the parchment shell.

### Card play UI (next iteration — preview)

Static mock of the proposed **trading-card** play layout (KÖMT art, room / encounter / object tabs):

`npm run dev -w @qr-adventure/web` → [http://localhost:5173/card-play-preview.html](http://localhost:5173/card-play-preview.html)

Source: `public/card-play-preview.html` (design mock). Production play uses the same markup in `GamePlay.tsx` and loads `/themes/<pack>/…` from `adventure.themes`. Art uses a **fixed-height** frame; location text has a **minimum** height then the card **grows downward** with longer copy (page scroll, no inner scrollbars).

**Card chrome themes:** `apps/web/public/themes/<pack>/` (`basic/light`, `basic/dark`, `card-play-layout.css`). Adventures set `adventure.themes: basic` in YAML. Preview: `public/card-play-preview.html`.

---

## File map (what to open)

| Area | Path |
|------|------|
| **Global CSS, tokens, components** | `apps/web/src/app.css` |
| **App shell & navigation** | `apps/web/src/App.tsx` |
| **Screens** | `MenuScreen.tsx`, `CatalogPicker.tsx`, `InstallPage.tsx`, `WelcomePage.tsx`, `GamePlay.tsx`, `SaveInvalidPage.tsx`, `QrScanner.tsx` |
| **Modals & widgets** | `components/PlayerMapPanel.tsx`, `components/PlayerHelpModal.tsx`, `components/PlayGameMenuModal.tsx`, `components/PlayToolbarIcons.tsx`, `components/PlayStatIcons.tsx`, `components/AdventureSummaryFacts.tsx`, `components/LanguageSelector.tsx`, `components/ThemeSelector.tsx`, `components/ManualQrEntryToggle.tsx`, `components/ClientDeveloperModeToggle.tsx` |
| **Theme preference** | `themePreference.ts`, wired in `clientUiSettings.tsx` + bootstrap in `main.tsx` |
| **Adventure summary (counts)** | `adventurePackageSummary.ts`; catalog stats from `scripts/sync-adventure-packages.mjs` → `adventureCatalog.generated.json` |
| **Player locales (HU, EN, …)** | `apps/web/src/locales/hu.ts`, `en.ts`, registry `locales/index.ts` |
| **Locale how-to** | `apps/web/src/locales/README.md` (`uiStrings.ts` re-exports from `locales/`) |
| **Fog-of-war map colors & radius** | `packages/engine/src/player-map-config.ts` (re-export: `config/player-map.ts`) |
| **Map canvas geometry** | `apps/web/src/playerMapGeometry.ts`, `playerMapReveal.ts` |
| **PWA HTML meta** | `apps/web/index.html` |
| **Web manifest** | `apps/web/public/manifest.webmanifest` |
| **Entry / mode classes** | `apps/web/src/main.tsx` (`client-player-mode` / `client-developer-mode` on `<html>`) |

Adventure **story text and images** live under `adventures/<id>/` and `apps/web/public/adventures/` — not part of the shell theme.

---

## Color & token palette

All design tokens are CSS variables on `:root` in `app.css` (**light**). **Dark** overrides the same names under `[data-theme="dark"]`. **Prefer changing tokens** over new hard-coded hex so both themes stay in sync.

| Token | Light (typical) | Typical use |
|-------|-----------------|-------------|
| `--bg` | `#e6d9bc` | Page base |
| `--bg-top` / `--bg-bottom` | tan gradient ends | Background gradient |
| `--panel` / `--panel-deep` | cream / deeper cream | Cards, modals, action bar |
| `--border` / `--border-soft` | gold / tan | Frames, inputs |
| `--text` / `--muted` / `--ink` | browns | Body, hints, headings |
| `--accent` / `--accent-hover` | burgundy | Primary buttons |
| `--accent-dim` | gold | Badges, focus, status border |
| `--ink-blue` | navy (light) / lighter blue (dark) | Sparse emphasis |
| `--danger` | red | Errors |
| `--shadow` | soft brown (light) / black (dark) | Elevation |
| `--backdrop` | semi-transparent overlay | `.modal-backdrop` |
| `--input-bg` | near-white (light) / deep panel (dark) | `.puzzle-input`, selects |
| `--status-panel-start` | cream highlight | `.status-panel`, `.ending-panel` |
| `--top-bar-tint` | light cream wash | Play header toolbar row |
| `--surface-muted` | `#e8dcc0` (light) | Secondary surfaces |
| `--panel-inset-highlight` | inset panel sheen | `.panel` inner edge |

**Page background** (`body`): layered **radial gradients** + linear gradient using `--bg-top` / `--bg` / `--bg-bottom`. Dark mode uses a separate `[data-theme="dark"] body` gradient block.

**Theme application:** `document.documentElement.dataset.theme` is `"light"` or `"dark"` (resolved from user preference in `themePreference.ts`). `color-scheme` on `<html>` matches effective theme.

**Browser chrome:** `index.html` default `theme-color` is `#e6d9bc` (light). Runtime updates meta `theme-color` to `#e6d9bc` / `#1a1510` when theme changes. Align `manifest.webmanifest` when rebranding.

---

## Typography

| Element | Style |
|---------|--------|
| **Root** | `Palatino Linotype`, Palatino, Book Antiqua, Georgia, Times, **serif**; `line-height: 1.5` |
| **Adventure title** (play header) | `clamp(1rem, 4.2vw, 1.2rem)`, weight 700, `--ink` |
| **Panel h2** | ~1.05rem, `--ink` |
| **Panel h3 / section labels** | ~0.85rem, uppercase, small-caps, letter-spacing, `--muted` |
| **Room / story text** | `.room-text`, `pre-wrap`, `--text` |
| **Modal titles** | small-caps, 1rem |
| **Monospace** | Inventory count, manual QR input, debug code — `ui-monospace`, Consolas |

Player-visible **strings** are not in CSS; edit `locales/hu.ts`, `locales/en.ts` (exported via `uiStrings.ts`).

---

## Layout shell

| Token / rule | Meaning |
|--------------|---------|
| `--app-max-width` | `28rem` — centered column |
| `--page-pad-x` | Horizontal padding `clamp(0.75rem, 4.2vw, 1rem)` |
| `--safe-*` | `env(safe-area-inset-*)` for notch / home indicator |
| `--touch-min` | `44px` minimum control height |
| `.app` | Column flex; bottom padding reserves space for fixed action bar |
| `.main` | Scrollable content between header and footer |

**Play header** (`.top-bar--play`): grid — title row + **icon toolbar** top-right; stats (HP / damage / score) on second row.

**Fixed footer** `.action-bar`: primary actions (Scan QR, Fight when applicable). Gradient panel-deep background, top border `--border`.

---

## Components (CSS classes)

### Panels & content

- **`.panel`** — cream card, soft border, inset highlight shadow.
- **`.status-panel`** — italic status messages, gold-tinted gradient.
- **`.scene-image-panel`** — double border frame; **`.scene-image`** — 16:9 max height, `sepia(0.15)` filter.
- **`.room-panel`** — room/object/encounter narrative.
- **`.puzzle-panel`** / **`.puzzle-input`** — text field on `--input-bg`, focus ring `--accent-dim`.
- **`.ending-panel`** — completion message.

### Buttons

| Class | Appearance |
|-------|------------|
| **`.btn`** | Default: `--panel-deep`, `--border-soft`, min-height touch target |
| **`.btn.primary`** | `--accent` background, cream text, bold |
| **`.btn.ghost`** | Transparent, no shadow (header, toolbar-adjacent) |
| **`.btn.small`** | Used in Studio-adjacent patterns; sparse in player |
| **`.install-continue`** | Full-width primary CTA on menu/install flows |

### Modals

- **`.modal-backdrop`** — `var(--backdrop)`, **bottom-aligned** sheet (map, inventory, QR scanner).
- **`.modal-backdrop-top`** — same overlay, **top-aligned** panel (drops under play header). Used for **Settings** and **Help** during play.
- **`.modal`** / **`.modal-wide`** — panel surface, double-style border; wide used for map & help.
- **`.modal-header`** — title + ghost close/back.

### Start screen (main menu)

**Component:** `MenuScreen.tsx`

Two stacked panels (no “Settings” heading on start screen; theme is **not** offered here):

1. **`.menu-intro-panel`** — placeholder hero copy + language only  
   - Strings: `ui.menu.introTitle`, `ui.menu.introText` (replace when marketing copy is ready).  
   - **`.menu-intro-lead`** — intro body.  
   - **`.menu-settings-stack`** + **`LanguageSelector`** (row layout via existing menu-settings rules).

2. **`.menu-adventures-panel`** — heading **Adventures**, short lead (`ui.menu.subtitle`), then empty state or adventure list; install / reset actions; optional **`.menu-continue-bar`**.

Also: **`.menu-adventure-list`**, **`.menu-adventure-card`**, **`.menu-continue-bar`**.

### In-game Settings (toolbar ☰)

**Component:** `PlayGameMenuModal.tsx` — title `ui.settings.title` (not “Menu”).

**`.play-game-menu-stack`** contains:

- **`.play-game-menu-preferences`** — `LanguageSelector` + **`ThemeSelector`** (border below).
- **`ManualQrEntryToggle`**, **`ClientDeveloperModeToggle`**
- **`.play-game-menu-exit`** — back to main menu (`ui.app.backToMenu`)

**`.menu-settings-stack`** is reused for preference rows; **`.client-setting-toggle`** / **`.is-on`** for toggles.

### Install / catalog

- Shared **`.install-*`** classes (section titles, acknowledge checkbox, continue CTA).
- **`AdventureSummaryFacts`** — title, language label, stat list (locations / objects / monsters). Classes: **`.adventure-summary-facts`**, **`.adventure-summary-title`**, **`.adventure-summary-row`**, **`.adventure-summary-stats`**.
- **Catalog list:** each **`.sim-item.install-catalog-item`** embeds the same summary (stats from generated catalog JSON).
- **Install confirm:** summary from loaded package YAML; optional **`install-description`** below.

### Inventory sheet

- **`.inventory-btn`**, **`.inventory-count`** / **`.play-toolbar-badge`** — circular count badge `--accent-dim` on `--panel` text.

### Errors

- **`.error-text`**, **`.scanner-error`**, **`.scanner-reject`** — `--danger` tints.

---

## Icons (play header toolbar)

**Source file:** `apps/web/src/components/PlayToolbarIcons.tsx`

| Icon | Component | Role |
|------|-----------|------|
| Bag | `IconInventorySack` | Inventory (26×26 SVG, class `play-toolbar-icon-sack`) |
| Map | `IconMap` | Player map |
| Help | `IconHelp` | `?` in circle (no text) |
| Settings | `IconMenu` | Hamburger → in-game **Settings** panel (not main menu) |

**Style conventions:**

- SVG `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`.
- Color comes from **`.play-toolbar-icon-btn`** (`color: var(--ink)`).
- Wrapper: **`.play-toolbar-icon-btn`** in `app.css` — `2.35rem` square, fill `var(--top-bar-tint)`, border `--border-soft`, radius `6px`.

**Order (left → right in toolbar):** inventory → map → help → settings (☰).

**Labels:** `ui.play.menu` → “Settings” / “Beállítások” (toolbar `aria-label`).

### Stat icons (play header)

**Source file:** `apps/web/src/components/PlayStatIcons.tsx`

| Icon | Component | Stat | Color token |
|------|-----------|------|-------------|
| Heart | `IconStatHp` | Health | `--accent` |
| Sword | `IconStatDamage` | Damage | `--ink` |
| Star | `IconStatScore` | Score | `--accent-dim` |

Displayed via **`PlayStatItem`** (icon + numeric value). Full words (`HP`, `ÉP`, etc.) remain as `title` / `aria-label` from `uiStrings.ts`. Styles: `.play-stat`, `.play-stat-value`, `.play-stats` in `app.css`.

To replace with image assets: swap SVG components or use `<img>` inside `PlayToolbarIconButton`; keep `aria-label` / `title` from `uiStrings.ts`.

---

## QR scanner UI

**Component:** `QrScanner.tsx`  
**Styles:** `.qr-scanner-stage`, `.qr-reader`, `.qr-viewfinder`, `.qr-viewfinder-frame`, `.scanner-manual-*`

| Element | Notes |
|---------|--------|
| Stage | Dark preview area `#1a1510`, border `--border-soft` |
| Video | Scaled ~114%, `object-fit: cover`; library shade hidden — custom viewfinder only |
| Viewfinder | White rounded rect; dim overlay via `box-shadow` 9999px spread |
| Frame size | Synced via CSS variable `--qr-frame-size` from JS |

---

## Player map (canvas)

Rendered in **`PlayerMapPanel.tsx`** (HTML canvas, not DOM/CSS map).

**Colors & metrics** — edit `PLAYER_MAP_CONFIG` in `packages/engine/src/player-map-config.ts`:

| Key | Default | Role |
|-----|---------|------|
| `reveal_radius_px` | 175 | Fog reveal blob size |
| `reveal_wobble` | 0.24 | Irregular edge |
| `hidden_background` / `hidden_background_bottom` | parchment tans | Unexplored areas (match page bg) |
| `marker.location_fill` / `location_stroke` | tan / brown | Active location waypoint |
| `marker.location_muted_*` | lighter tan | No pending object QR |
| `marker.you_are_here_*` | reds | Current location pin + label bar |

**Drawing logic:** wobbly circles (`playerMapReveal.ts`), role badges (entry/hospital) drawn in TSX with hard-coded greens/reds for badges — change there when rebranding map chrome.

**CSS:** `.player-map-panel`, `.player-map-canvas-wrap` — sizing only; art is canvas.

---

## Help overlay

- **Button label:** `ui.help.open` / `ui.help.close` in locale files
- **Content:** per-locale `guide` in `locales/hu.ts`, `en.ts` (`getPlayerGuide`)
- **Layout:** `PlayerHelpModal.tsx` + `.player-help-*` in `app.css`
- **Placement:** **top** sheet (`modal-backdrop-top`), same as in-game Settings

---

## Internationalization

| Concern | File |
|---------|------|
| Per-language strings | `locales/hu.ts`, `locales/en.ts` (one file per language) |
| Registry & API | `locales/index.ts` (`localePacks`, `listLocales`, `getUi`, `getPlayerGuide`) |
| Language dropdown | `components/LanguageSelector.tsx` — options from `listLocales()`; compact mode on some error/shell bars |
| Theme dropdown | `components/ThemeSelector.tsx` — **in-game Settings only** (not start intro panel) |
| Locale persistence | `localStorage` key `qr-client-locale`; `ClientUiSettingsProvider` |
| Theme persistence | `localStorage` key `qr-client-theme`: `light` \| `dark` \| `system` (default **system**) |
| Document `lang` | Updated in `main.tsx` / `clientUiSettings.tsx` |
| Install stat labels | `ui.install.languageLabel`, `statRooms`, `statObjects`, `statMonsters` |
| Settings copy | `ui.settings.*` (title, theme options, manual QR) |

Add French: copy `en.ts` → `fr.ts`, translate, append to `localePacks` in `index.ts` (see `locales/README.md`).

Adventure YAML remains author language.

---

## Developer mode (optional chrome)

When enabled (`qr-client-developer-mode`):

- Extra controls: simulate scan, reset save, debug flags, adventure id badge.
- `<html class="client-developer-mode">` — hook for CSS overrides if needed.
- Default players use **`client-player-mode`** only.

Do not rely on developer-only UI for player-facing design sign-off.

---

## Screen flow (for wireframes)

```text
Main menu → Catalog → Install → Welcome → Play
           ↘ SaveInvalid (recovery)
Main menu: intro panel (placeholder + language) + adventures panel
Play: header + main narrative + bottom action bar
      modals: Map & Inventory (bottom sheet), QR scanner (bottom), Help & Settings (top sheet)
```

| Screen | Main component |
|--------|----------------|
| Main menu (start) | `MenuScreen.tsx` — intro + adventures; language on intro only |
| Pick adventure | `CatalogPicker.tsx` — rows show `AdventureSummaryFacts` |
| Download / validate | `InstallPage.tsx` — summary + description + install notice |
| Intro | `WelcomePage.tsx` |
| Gameplay | `GamePlay.tsx` |
| Broken save | `SaveInvalidPage.tsx` |

---

## Redesign checklist

1. **Tokens first** — update `:root` **and** `[data-theme="dark"]` in `app.css`; sync `index.html` `theme-color`, `themePreference.ts` `THEME_COLORS`, and `manifest.webmanifest`.
2. **Buttons & panels** — ripple through `.btn*`, `.panel`, `.modal`, `.action-bar`.
3. **Play toolbar** — SVGs in `PlayToolbarIcons.tsx` + `.play-toolbar-icon-btn`.
4. **Map** — `player-map-config.ts` + badge colors in `PlayerMapPanel.tsx`.
5. **Scanner** — `app.css` QR section + `QrScanner.tsx` if layout changes.
6. **Copy** — `locales/*.ts` (`menu.introTitle` / `introText`, settings, install stats) if tone changes (not required for pure visual refresh).
7. **Catalog stats** — run `npm run sync-adventures` after YAML changes so picker/install counts stay accurate.
8. **Test viewports** — 360×800 and 375×812 per `MOBILE_LAYOUT.md`; spot-check **light**, **dark**, and **system** theme.
9. **Scene images** — adjust `.scene-image` filter or remove sepia if art direction changes.

---

## Studio (separate product UI)

Authors use **Studio** at `apps/studio`: editor sidebars, world map (React Flow), validation panel. Style entry point: **`apps/studio/src/studio.css`** and `studioUi.ts` strings. Redesigning the player does **not** automatically update Studio.