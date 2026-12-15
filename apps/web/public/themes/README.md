# Card UI themes (web app)

Canonical location for play-card chrome. Vite serves this folder at `/themes/…`.

## Layout

```
public/themes/
  manifest.json
  basic/
    card-play-layout.css
    light/   theme.css + PNG/SVG
    dark/    theme.css + PNG/SVG
```

Add `forest/`, `cyberpunk/`, etc. with the same `light/` + `dark/` shape.

## Adventures

```yaml
adventure:
  themes: basic   # pack folder name under public/themes/
```

## Regenerate basic bitmaps

Masters: `apps/web/theme-sources/basic/`  
Script (stop dev server first on Windows):

```bash
python apps/web/scripts/generate-basic-theme-assets.py
```

## New pack

1. Copy `basic/` → `<id>/`, edit both `theme.css` files and assets.
2. Add `"<id>"` to `manifest.json` and `KNOWN_CARD_THEME_PACKS` in `packages/engine/src/cardThemePacks.ts`.