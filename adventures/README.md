# Adventure packages

Each subfolder is one installable adventure for the player client.

## Adding a new adventure

1. Create a folder under `adventures/` (e.g. `my_game/`).
2. Put the package YAML inside as **`adventure.yaml`**, or **`my_game.yaml`**, or the only `.yaml` file in that folder.
3. Set `adventure.id` and `adventure.title` in the YAML.
4. Save the file under `adventures/<folder>/` (Studio **Export YAML** → pick that path, e.g. `komt.yaml` in `adventures/komt/`).
5. While `npm run dev` is running, saving YAML under `adventures/` auto-syncs to the client (`public/adventures/`). Otherwise run `npm run sync-adventures` from the repo root once before install.
6. **`adventure.id` in YAML must stay stable** — it must match the catalog entry (changing it back to `my_adventure` breaks `komt` install). After edits, delete the adventure on the phone and install again (or bump `adventure.version` so you can spot updates).

Optional: edit `apps/web/adventure-catalog.overrides.json` to customize picker labels or the default adventure. Players open the app via the **launch QR** on the player menu (your deployed URL); adventures are chosen from the in-app catalog.