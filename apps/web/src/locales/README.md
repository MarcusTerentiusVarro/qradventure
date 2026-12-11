# Player UI locales

Each language is one file exporting a **`locale pack`**: `id`, `label`, `abbr` (3-letter UI code), `ui` (all shell strings), and `guide` (help modal).

| File | `id` | Role |
|------|------|------|
| `hu.ts` | `hu` | Canonical message shape (`HuUiStrings` / `UiStrings`) |
| `en.ts` | `en` | Must match `UiStrings` keys and types |

## Add a language (e.g. French)

1. Copy `en.ts` → `fr.ts`.
2. Set `id: "fr"`, `label: "Français"`, and `abbr: "FRA"` (three letters in the dropdown).
3. Translate every string in `ui` and `guide`.
4. Register in `index.ts`:
   ```ts
   import { frPack } from "./fr.js";
   export const localePacks = [huPack, enPack, frPack];
   ```
5. The menu **language** dropdown lists all packs from `listLocales()` automatically.

Adventure YAML text is **not** in these files — only player chrome and help.

## API

- `listLocales()` — dropdown options
- `getUi(locale)` — UI strings for React (`useUi()`)
- `getPlayerGuide(locale)` — help content
- `isClientLocale(id)` — validate stored preference

Legacy re-exports: `src/uiStrings.ts` → `locales/index.ts`.