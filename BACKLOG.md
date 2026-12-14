# Backlog — interaktív kalandtérkép (Studio + Player)

Ez a dokumentum a **World map / tervezőtérkép** fejlesztésének részletes tervét és feladatlistáját tartalmazza.  
A játékmotor **nem függ** a térképtől; a `design` blokk **opcionális szerzői meta**.

---

## 1. Vízió (rövid)

- A szerző **vizuálisan** rakja össze a vázat: szobák, objektumok, szörnyek, tárgyak (objektumhoz kötve), szoba–szoba átjárások.
- **Részletek** (leírás, események, QR, feltételek) a meglévő Studio szekciókban.
- Elemek **kisebb körök**, **kattinthatók**, **szabadon húzhatók** (normalizált 0–1 koordináták).
- Később: **emeletek / alaprajz** (SVG+PNG), majd **Player térkép** (pozíció, opcionálisan geo).

---

## 2. Rögzített döntések (2025-12-08)

| Téma | Döntés |
|------|--------|
| Meta tárolás | Beágyazva: **`design:`** az `adventure.yaml`-ban |
| Koordináták | **Normalizált 0–1** (x, y), később `floor` id |
| Interaktív UI | **React Flow** (`@xyflow/react`) |
| Első interaktív felvétel | **Szoba + objektum + szörny + tárgy** (tárgy objektum közelében / grants logika) |
| Szoba–szoba vonal | **Vizuális + szerzői megjegyzés**; játéklogika érintetlen |
| Új entitás pozíció | **Auto „közel”** elhelyezés, ha nincs layout; meglévő pozíciók megmaradnak |
| YAML blokk neve | **`design`** |
| Élek megjelenítése | **Réteg kapcsolók**: játéklogika / átjárások / mind |
| Player scope | **Teljes vízió** ebben a backlogban (külön epicek) |
| Studio map UI nyelv | **Angol** (egyelőre) |
| Tárgy a térképen | **Objektumhoz kötött** (grants modell), nem önálló szoba-node |
| Alaprajz formátum | **SVG + PNG** (adventure sync mintán) |
| D3.5 item + esemény | **Auto stub** `interaction_events` + `add_item` |
| D3.7 törlés | **Két művelet:** Remove from map / Delete entity (confirm) |
| P1.3 látogatott | **`visited_*` flag-ekből**, ahol van |
| P2.1 geo | **`design.layout.nodes[room:x].geo`** `{ lat, lng }` |

---

## 3. Adatmodell v0 (`design`)

Cél-schema (implementáció Epic D0):

```yaml
design:
  layout:
    version: 1
    nodes:
      room:<id>: { x: 0.35, y: 0.2, floor: default }
      object:<id>: { x: 0.4, y: 0.45, floor: default }
      monster:<id>: { x: 0.38, y: 0.55, floor: default }
      item:<id>: { x: 0.52, y: 0.48, floor: default }
    links:
      - id: link_library_crypt          # opcionális, generálható
        from: room:library
        to: room:crypt
        kind: passage                   # csak design; nem engine condition
        label: ""                       # rövid címke a vonalon
        note: ""                        # szerzői megjegyzés (panelben)
  floors:                               # Epic D5
    - id: default
      title: Ground floor
      image: plans/ground.svg           # vagy .png
      width: 1000                       # referencia méret (normalizáláshoz)
      height: 800
```

**Szabályok**

- `x`, `y` ∈ [0, 1], origó: bal felső (egyeztetés React Flow + háttérképnél dokumentálni).
- Node id egyezik a `buildAdventureGraph` konvencióval: `room:`, `object:`, `monster:`, `item:`.
- Hiányzó node → Epic D2 auto „közel” vagy Validation figyelmeztetés.
- Engine runtime **nem olvassa** a `design` blokkot; parse/validate **megőrzi** (opcionális szekció).

---

## 4. Epicek áttekintése

| Epic | Név | Cél |
|------|-----|-----|
| **D0** | Adatmodell + parse | `design` a YAML-ban, típusok, merge layout |
| **D1** | React Flow read-only | Körök, pan/zoom, kattintás → szekció, rétegek |
| **D2** | Drag + layout mentés | Pozíció persist, új node auto-közel |
| **D3** | Felvétel a térképről | + room/object/monster/item stub |
| **D4** | Passage szerkesztő | Szoba–szoba link + label + note |
| **D5** | Emeletek / alaprajz | floors, háttér, emeletváltó |
| **D6** | Studio polish | Validáció, tesztek, UX |
| **P1** | Player — design-aware | Opcionális belső térkép (floor + pozíció) |
| **P2** | Player — geo (később) | Geo / valós térkép hook |

---

## Epic D0 — Adatmodell és parse

**Cél:** A Studio és export/import kezelje a `design` blokkot; a graph builder használja a pozíciókat.

### Feladatok

- [x] **D0.1** `AdventurePackage` bővítése: opcionális `design?: DesignDocument` (`packages/engine/src/types.ts`).
- [x] **D0.2** YAML parse: `design` beolvasás/normalizálás (`parse.ts`, `normalizeDesignDocument`).
- [x] **D0.3** `validate.ts`: opcionális `design` ellenőrzés (`validateDesignDocument`).
- [x] **D0.4** Engine teszt: `design.test.ts` + runtime smoke design nélkül.
- [x] **D0.5** `buildAdventureGraph`: pozíció merge `getDesignCanvasPosition` (normalizált → canvas px).
- [x] **D0.6** Dokumentáció: `INSTALL.md` (design blokk) + export round-trip Studio `yaml-io` (parse már kezeli).

**Elfogadás**

- Meglévő kalandok layout nélkül ugyanúgy megnyílnak.
- Layouttal a node koordináták 0–1-ben követik a YAML-t.

**Érintett fájlok (várható)**

- `packages/engine/src/types.ts`, `parse.ts`, `validate.ts`
- `apps/studio/src/adventureGraph.ts`, `studioSchema.ts` (ha van)

---

## Epic D1 — React Flow (read-only + navigáció)

**Cél:** Lemigálni az SVG `GraphSection`-t (vagy párhuzamosan), React Flow alap UX.

### Feladatok

- [x] **D1.1** Függőség: `@xyflow/react` (+ CSS) Studio `package.json`.
- [x] **D1.2** `WorldMapFlow.tsx` + `MapEntityNode.tsx`: RF node típusok — `room` | `object` | `monster` | `item` (kör/badge, méret kind szerint).
- [x] **D1.3** Élek: számított élek (`contains`, `grants`, `blocks`, `random`) + `design.layout.links` (`passage`) — `mapFlow.ts` stílus.
- [x] **D1.4** **Réteg kapcsolók** (toolbar): *Gameplay edges* / *Passages* / *All*.
- [x] **D1.5** Node kattintás → `openMapFocus` + `useMapEntityFocus` (Locations / Objects / Monsters / Items).
- [x] **D1.6** Pan/zoom (`Controls`, `MiniMap`), dedikált canvas magasság; scroll a szekción belül.
- [x] **D1.7** RF layout: D0 `getDesignCanvasPosition` (1200×800) → `buildFlowNodes` offset.

**Elfogadás**

- Black Tower térképe áttekinthető, rétegek kapcsolhatók, kattintás megnyitja a megfelelő szekciót.

**Függőség:** D0 kész.

---

## Epic D2 — Húzás és layout mentés

**Cél:** Szerkeszthető pozíciók, auto-közel új entitásoknak.

### Feladatok

- [x] **D2.1** `onNodeDragStop` → `patchDesignNode(id, { x, y })` normalizálva (`canvasCenterToNormalized`).
- [x] **D2.2** `designPatch.ts` + `projectContext`: `patchDesignLayoutNode`, `ensureDesignNode`, `removeDesignLayoutNode`, `resetDesignLayout`.
- [x] **D2.3** Új entitás űrlapról: `ensureDesignNodePosition` → auto-graph pozíció (place_near előnézet).
- [x] **D2.4** Gomb: **Reset layout** — törli `design.layout.nodes` (confirm; linkek maradnak).
- [x] **D2.5** Gomb: **Fit view** (`useReactFlow().fitView`).
- [x] **D2.6** Teszt: `designPatch.test.ts` + engine `canvasCenterToNormalized`.

**Elfogadás**

- Húzás után F5 / újranyitás megőrzi a pozíciót.

**Függőség:** D1.

---

## Epic D3 — Entitás felvétel a térképről

**Cél:** Vizuális váz; stub rekordok a csomagban.

### Feladatok

- [x] **D3.1** Toolbar: **Add location** — kattintás a vászonra → `rooms[]` stub + design node (`mapEntityMutations.ts`).
- [x] **D3.2** **Add object** — szoba node kijelölés → vászon → `objects[]` + `room.objects` + layout.
- [x] **D3.3** **Add monster** — `MapMonsterPlacementDialog`: blocking / random / definition (+ stub timer/flags randomhoz).
- [x] **D3.4** **Add item** — object node + vászon → `items[]` stub.
- [x] **D3.5** Grants stub: `take_*` event + `add_item` + `object.interaction_events`.
- [x] **D3.6** `slugId.ts` / `uniqueEntityId` — Locations + űrlapok + map.
- [x] **D3.7** Jobb klikk menü: *Remove from map* / *Delete entity*.
- [x] **D3.8** Engine `MISSING_QR_MAPPING` + node „no QR” badge.

**Elfogadás**

- Üres pálya összerakható csak a térképről; részletek később az űrlapokon.

**Függőség:** D2.

---

## Epic D4 — Passage (szoba–szoba) szerkesztő

**Cél:** `design.layout.links` CRUD, label + note.

### Feladatok

- [x] **D4.1** **Connect passage** toolbar — két `room` node → `designPassageLinks.addPassageLink`.
- [x] **D4.2** Passage kattintás → `PassageLinkEditor` (`label`, `note`).
- [x] **D4.3** Törlés: panel gomb + edge jobb klikk.
- [x] **D4.4** Passage élek továbbra is csak `design.layout.links` (gameplay réteg változatlan).
- [x] **D4.5** Validation: meglévő `validateDesignDocument` (room végpontok).

**Elfogadás**

- Átjárások látszanak, megjegyzés exportálódik YAML-ba, engine ignore.

**Függőség:** D1 (min. read-only edges), teljes szerkesztés D2 után.

---

## Epic D5 — Emeletek és alaprajz

**Cél:** Több szint, háttérkép, elemek floor-hoz kötve.

### Feladatok

- [x] **D5.1** `FloorsSection` — `design.floors[]` CRUD (`designFloors.ts`).
- [x] **D5.2** Kép path + session preview; `sync-adventures` másolja a `plans/` mappát; Studio `/adventures` static.
- [x] **D5.3** World map floor váltó + `FloorPlanNode` háttér.
- [x] **D5.4** Map felvétel `placementFloor`; layout `floor` mező (`patchDesignNode`).
- [x] **D5.5** Normalizált x,y emeletenként (`filterGraphByFloor`, floor ref width/height).
- [x] **D5.6** Validation: `design.floors` image kötelező; floor id a node-okon (`validateDesignDocument`).

**Elfogadás**

- Legalább 2 emelet, háttér SVG vagy PNG, elemek emelet szerint szűrve.

**Függőség:** D2.

---

## Epic D6 — Studio minőség

### Feladatok

- [x] **D6.1** Validation szabályok: hiányzó design node, átfedő pozíciók (opcionális warning), orphan object nincs szobán.
- [x] **D6.2** `adventureGraph.test.ts` + új `designLayout.test.ts` (merge, normalize).
- [x] **D6.3** RF integrációs teszt (smoke): graph build nem üres Black Tower-re.
- [x] **D6.4** Performance jegyzet: >50 node esetén `onlyRenderVisibleElements` / egyszerűsített label.
- [x] **D6.5** Régi SVG `GraphSection` eltávolítása vagy „Classic view” kapcsoló (egy release után deprecated).

**Függőség:** D1–D4.

---

## Epic P1 — Player belső térkép (design-aware)

**Cél:** Opcionális „Térkép” nézet játék közben — **nem** helyettesíti a QR-t.

**Állapot (2026-12-14):** Epic P1 **kész** (térkép, jelölők, offline `plans/`, passage vonalak).

### Feladatok

- [x] **P1.1** Ha `design.floors` + layout van: play toolbar **Map** (`GamePlay`, `view.player_map`; gomb tiltva, ha nincs térkép).
- [x] **P1.2** Aktuális helyszín kiemelése — `current_room` + `is_current` marker, piros pin + címke (`PlayerMapPanel`, `PLAYER_MAP_CONFIG`).
- [x] **P1.3** Felfedezett helyek — `world_state.discovered_rooms` (szoba QR után), irregular reveal körök (`playerMapReveal.ts`); **`muted`** marker, ha a szobában nincs már beolvasandó objektum QR (`scanned_objects`). *Megjegyzés:* nem kizárólag `visited_*` flag-ek, hanem dedikált mentés + scan állapot.
- [x] **P1.4** Passage vonalak read-only a canvasen (`buildPlayerMapView` → `passages`, `PlayerMapPanel` dashed stroke; mindkét szoba felfedezett).
- [x] **P1.5** Offline: `plans/` floor képek ugyanaz az **IndexedDB asset cache**, mint a jelenetképek (`collectPackageImageRefs`, `cachePackageImages` install + resume backfill; `PlayerMapPanel` → `useAdventureSceneImage`).

**Elfogadás**

- Telepített kalandban offline is látszik az alaprajz + „hol vagy”.

**Függőség:** D5; implementáció: `packages/engine/src/player-map.ts`, `player-map-config.ts`, `apps/web/src/components/PlayerMapPanel.tsx`, `playerMapGeometry.ts`.

---

## Epic P2 — Geo / valós térkép

**Cél:** Opcionális valós világ koordináták a szobáknál; játékban **OpenStreetMap** réteg a belső alaprajz mellett. *GPS játékos pozíció későbbi bővítés.*

### Feladatok

- [x] **P2.1** Schema + normalize/validate: `design.layout.nodes[room:x].geo` `{ lat, lng }` (`types.ts`, `design.ts`).
- [x] **P2.2** Studio: helyszín node szerkesztőben lat/lng + törlés (`MapEntityEditor`, `setDesignNodeGeo`).
- [x] **P2.3** Player: **Floor plan** / **Real map** fülek ha `geo_available`; Leaflet + OSM; `geo_markers` felfedezett szobákra (`PlayerMapModal`, `PlayerGeoMapPanel`, `buildPlayerMapView`).
- [x] **P2.4** Adatvédelem szöveg: fix szerzői koordináták, nem eszköz GPS; tile hálózat (`geoPrivacyNotice` HU/EN).

**Függőség:** P1, D5.

---

## 5. Implementációs sorrend (ajánlott)

```
D0 → D1 → D2 → D3 → D4 ─┐
                         ├→ D6
              D2 → D5 ────┘
D5 + P1 asset cache → P1 → P2
```

**Mérföldkövek (demo)**

| Milestone | Epicek | Demo |
|-----------|--------|------|
| **M1** | D0, D1 | RF térkép, kattintás, rétegek |
| **M2** | D2 | Húzás, YAML mentés |
| **M3** | D3 | + entitások a térképről |
| **M4** | D4 | Passage + note |
| **M5** | D5, D6 | Alaprajz szintek |
| **M6** | P1 | Player map nézet — **kész** |
| **M7** | P2 | Geo (ha kell) |

---

## 6. Kockázatok

| Kockázat | Mitigáció |
|----------|-----------|
| React Flow vs meglévő `graphGeometry` | Élek path: kezdetben RF default edge; custom edge csak passage-nél |
| Normalizált vs RF belső px | Egy `designCoords.ts` konverziós modul, tesztek |
| YAML merge konfliktusok | Studio mindig teljes `design` blokkot ír; patch helper atomikus |
| Player scope creep | P1 csak olvasó; QR marad elsődleges navigáció |

---

## 7. Kapcsolódó fájlok ma

| Terület | Fájl |
|---------|------|
| Auto-layout (legacy) | `apps/studio/src/adventureGraph.ts`, `graphGeometry.ts` |
| World map (React Flow) | `apps/studio/src/components/WorldMapFlow.tsx`, `mapFlow.ts`, `sections/GraphSection.tsx` |
| Új entitás űrlap | `apps/studio/src/sections/LocationsSection.tsx` (`slugId`) |
| Package állapot | `apps/studio/src/projectContext.tsx` |
| Player map (engine) | `packages/engine/src/player-map.ts`, `player-map-config.ts`, `player-map.test.ts` |
| Player map (web) | `apps/web/src/components/PlayerMapPanel.tsx`, `playerMapGeometry.ts`, `playerMapReveal.ts` |
| Player map színek (globális) | `packages/engine/src/player-map-config.ts` (re-export: `config/player-map.ts`) |
| Player UI dokumentáció | `apps/web/UI_DESIGN.md` |

---

## 8. Egyéb (nem Epic, de nyitott)

| Tétel | Megjegyzés |
|-------|------------|
| **P2** | Geo réteg — **kész** (GPS játékos hely később). |
| **Főmenü bevezető** | Rövid MTT szöveg kész (`locales/hu.ts`, `en.ts`); finomhangolás igény szerint. |
| **KOMT geo** | Szoba `geo` a `komt.yaml` layoutban (0.1.7); igazi épület-koordinátákra cserélhető Studio-ban. |
| **GitHub push (munka PC)** | Zscaler blokkolja `git-receive-pack`; szinkron: `install/SYNC-WORKFLOW.md`, `sync-out/*.bundle`. |

---

*Utolsó frissítés: 2026-12-14 — **D0–D6, P1, P2 (geo réteg) kész**. Nyitott: főmenü szövegek finomítás, commit/push, opcionális GPS.*