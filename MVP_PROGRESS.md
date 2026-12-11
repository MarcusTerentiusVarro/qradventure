# MVP progress (vs Engine spec)

Major milestones. We pause after each for review before continuing.

| # | Milestone | Spec | Status |
|---|-----------|------|--------|
| 1 | **Package validation (Ch. 12)** — install gate, error codes, save checks | §12, Appendix F | **Done** |
| 2 | **Events & conditions** — all MVP action/condition types, rollback | §7–8 | **Done** |
| 3 | **Timers** — instances, expiry, timer events | §4, §7, §6 | **Done** |
| 4 | **Combat, hospital, encounters** | §9 | **Done (this step)** |
| 5 | **Save system** — schema version, validation on load | §10 | **Done** |
| 6 | **Offline PWA** — production build, cached packages | §2 | **Done** |
| 7 | **Reference adventure** — *The Black Tower* playable | §1.10 | **Done** |

## Already in POC

- Install QR → download UX → welcome → `entry_room`
- QR navigation (room / object / adventure)
- Gates (`required_condition`), inventory, flags, score, HP (state only)
- Object & room description variants, completion / `end_message`
- Hand-authored YAML (`adventures/poc`)
- Engine package reused by web app (Studio-ready)

## Milestone 7 — how to verify

```bash
npm test
npm run dev
```

- Package: `adventures/black_tower/adventure.yaml` (`id: black_tower`, version `1.0`).
- Install via **`BT-INSTALL`** or app picker **The Black Tower (reference)** / `?install=black_tower`.
- **BT-HALL** → begin → **BT-GROUNDS** → **BT-LIBRARY** → **BT-BOOK** (key, 2 min seal) + **BT-SWORD** → **BT-CRYPT** (orc) → **BT-CROWN**.
- Optional **BT-CHAPEL** heal; random **tower shade** on grounds (25%, 2 min linger).
- Engine smoke test: `packages/engine/src/black-tower.test.ts`.

## Milestone 6 — how to verify

```bash
npm run build
npm run preview -w @qr-adventure/web
```

- **Install flow**: fetches `public/adventures/<folder>/adventure.yaml`, validates, stores YAML in **IndexedDB**; install metadata stays in `localStorage`.
- **Gameplay offline**: after install, resume loads the package from IndexedDB (no network). App shell + YAML cached by the service worker (`CacheFirst` on `/adventures/*/adventure.yaml`).
- **Sync**: `npm run dev` / `npm run build` run `sync-adventures` (copies each `adventures/<folder>/` package into `apps/web/public/adventures/` and regenerates `adventureCatalog.generated.json`).
- **Catalog**: auto-built from `adventure.id` in each package; optional labels/install codes in `apps/web/adventure-catalog.overrides.json` (`POC-INSTALL` → `poc_gate`).
- Missing IDB + offline → “Adventure package unavailable offline” with retry / remove install.

## Milestone 5 — how to verify

```bash
npm test
npm run dev
```

- **SaveSlot** metadata: `adventure_version`, `created_at`, `last_played_at` (no persisted UI `status_message`).
- **`validateSaveSlot`**: adventure id/version binding, state shape, HP, flags, inventory, timer instances.
- **Legacy saves** (pre-metadata JSON) upgraded on load via `upgradeLegacySaveSlot` when structure is otherwise valid.
- **Version mismatch** (e.g. YAML bumped without reinstall) → load rejected with `INCOMPATIBLE_VERSION`.
- Web: corrupt/invalid save shows **Save could not be loaded** with **Clear save** / **Reinstall adventure**; valid progress resumes after refresh.

## Milestone 4 — how to verify

```bash
npm test
npm run dev
```

- **Combat** (`combat.ts`): spec §9.9 loop, variance, item modifiers (highest in inventory).
- **Triggers**: room `blocking_encounter` (sanctum blob) — scan `POC-VAULT`, then **Fight / Retreat** in-app; no monster QR codes.
- **Damage rolls**: ±20% of base (min swing 1) during battle only; header shows base DMG.
- **Death**: `player_death` sets `needs_hospital`, −3 score, **no teleport**. Only **POC-HOSPITAL** works until `hospital_recovery` runs.
- POC: chest grants **Wooden Cudgel** (+2 damage); sanctum entry fights **Vault Warden** (1 HP).
- UI shows **Combat** log panel after fights.

## Milestone 3 — how to verify

```bash
npm test
npm run dev
```

- `processTimerExpirations()` runs on resume / `buildView` / room & object scans (§6.17).
- Due timers fire their `expiration_event` (must include matching `expire_timer` — validated at install).
- POC start: **Castle Gate** (`POC-GATE`) → **Courtyard** (`POC-ENTRANCE`) with 30% **Krampus** linger (2 min on flee). Sanctum flow unchanged.
- Dev panel lists active timer instances and expiry time.

## Milestone 2 — how to verify

```bash
npm test
```

New/updated tests: `events-atomic.test.ts`, `actions-extended.test.ts`, `conditions-extended.test.ts`.

- All Appendix F **MVP actions** execute: `modify_damage`, `start_timer`, `stop_timer`, `expire_timer`.
- **Conditions**: `timer_*`, `current_room`, `hp_*`, `score_*`, composites.
- **Event atomicity**: failed action rolls back entire event.
- **Timers**: instances in `world_state.timers`; clock sync via `processTimerExpirations` in later milestone.
- Play UI shows **DMG** next to HP.

## Milestone 1 — how to verify

```bash
npm test
npm run dev
```

- Install POC: validation runs before **Continue** (invalid packages cannot install).
- In play mode, dev panel shows **Package validation: passed** and issue count.
- Tests in `packages/engine/src/validation.test.ts`.