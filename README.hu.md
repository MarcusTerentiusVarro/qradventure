# QR Adventure — felhasználói útmutató (Windows)

Ez a dokumentum azoknak szól, akik a **QR Adventure** játékot vagy szerkesztőjét szeretnék használni, és nem programozók. A lépéseket **Windows 10 vagy 11** alatt írjuk le. **Cursor** vagy más fejlesztői környezet **nem kell**.

A **játék (böngésző) felülete magyar nyelvű**; a beépített bemutató kaland (A fekete torony) szövegei is magyarul jelennek meg.

A csomag két részből áll:

| Program | Mire való |
|---------|-----------|
| **Játék** | Kalandok játszása böngészőben (QR kódok, mentés). |
| **Studio** | Kalandok szerkesztése (opcionális, haladóknak / szerzőknek). |

---

## Mit kapott?

Ön egy **mappát** kap (ZIP-ből kicsomagolva vagy pendrive-on). A csomag gyökerében keresse: **`install\CSOMAG-README.txt`** (gyors indulás). A mappa neve általában `qr_advenure` vagy hasonló. A belsejében több almappa van; a fontosak:

| Mit keressen | Hol van |
|--------------|---------|
| Telepítő (első alkalommal) | `install\setup-machine.bat` |
| Játék indítása (később mindig) | `install\run-player.bat` |
| Studio indítása | `install\run-studio.bat` |
| Beépített futtatókörnyezet (ha a csomag így készült) | `install\redist\win-x64\` — **nem kell külön programot telepíteni** erről. |

A csomagot valakitől kapta (ismerős, szerző, e-mail melléklet, pendrive). Ha az `install\redist\win-x64\` mappa **üres vagy hiányzik**, írjon annak, akitől a fájlt kapta, és kérje a **teljes** ZIP-et (a benne lévő `install\redist\win-x64` mappával együtt). Ha ez nem lehetséges, másik megoldás: telepítse a **Node.js LTS** változatot a [https://nodejs.org](https://nodejs.org) oldalról (alapértelmezett beállításokkal), indítsa újra a gépet, majd futtassa újra a `setup-machine.bat`-ot. A beépített `redist` mappás csomagnál **nem** kell külön Node-ot telepíteni.

**Internet:** az **első telepítés** során szükséges (a program többi részét tölti le a háttérben). Játék közben sok funkció offline is működhet, miután egyszer sikeresen telepített egy kalandot.

**Böngésző:** ajánlott a **Chrome**, **Edge** vagy **Firefox** újabb verziója.

---

## 1. Első telepítés (egyszer, ugyanazon a gépen)

### 1.1. Mappa előkészítése

1. Ha **ZIP fájl** van: jobb gomb a fájlon → **Kibontás mind** / **Extract All**.
2. Jegyezze meg, **hová** került a mappa (pl. `Dokumentumok\qr_advenure`). A továbbiakban ezt **projekt mappának** nevezzük.
3. Nyissa meg a **Fájlkezelőt**, lépjen be a projekt mappába, majd az **`install`** almappába.

### 1.2. Telepítés indítása

1. Keresse meg a **`setup-machine.bat`** fájlt.
2. **Dupla kattintás** a fájlra.
3. Megjelenik egy **fekete vagy kék parancssori ablak**. Ez normális.
   - **Ne zárja be**, amíg nem látja, hogy a telepítés **befejeződött** (sok sor szöveg futhat el; ez **több percig** is tarthat).
   - Ha a végén **„Setup finished”** vagy **„Setup completed successfully”** (angol szöveg) látszik, nyomjon egy billentyűt, ha a program kéri (**„Nyomjon meg egy billentyűt…”**), majd zárhatja az ablakot.
4. Ha **hibaüzenet** van (piros szöveg, vagy az ablak azonnal bezárul), olvassa el a **„Gyakori problémák”** részt lent, vagy nézze meg: `install\setup-machine.log` (szöveges napló ugyanabban az `install` mappában).

### 1.3. Ha a telepítés „tanúsítvány” vagy „SSL” hibát ír

Ritkán előfordul (pl. biztonságos wifi, régi vírusirtó). Próbálja meg így:

1. **Start menü** → írja be: **PowerShell** → nyissa meg (nem feltétlenül kell rendszergazdaként).
2. Másolja be sorban (a második sorban a **saját** mappa útvonalát írja be, ahova kicsomagolta a projektet):

   ```text
   cd "C:\Ide\a\projekt\mappa\qr_advenure"
   .\install\setup-machine.ps1 -InsecureNpm -Quick
   ```

   Példa útvonal: `C:\Users\Kovács\Dokumentumok\qr_advenure` — idézőjelek maradjanak, ha szóköz van a névben.

3. Ha a Windows **nem engedi** a futtatást (védelmi üzenet), írjon annak, akitől a csomagot kapta; ő tudja, hogyan készült a ZIP, vagy elküldheti a teljes, előre beállított változatot.

---

## 2. Játék elindítása (minden használatkor)

1. **Fájlkezelő** → projekt mappa → **`install`** mappa.
2. Dupla kattintás: **`run-player.bat`**.
3. Ismét megnyílik egy parancssori ablak; **hagyja nyitva** amíg játszik. Ha bezárja, a játék leáll.
4. Nyissa meg a böngészőt, és írja be a címsorba:

   ```text
   http://localhost:5173
   ```

   majd Enter.

5. Ha először látja az oldalt, és **nem tölt be**, várjon **10–20 másodpercet** (a háttérben még indul a szolgáltatás), majd frissítse az oldalt (**F5**).

**Fontos:** a `localhost` azt jelenti, hogy a program **ezen a számítógépen** fut; más gépről ez a cím önmagában **nem** működik.

---

## 3. Egyszerű kaland betöltése és játék (A fekete torony)

A csomagban van egy **rövid bemutató kaland** (**A fekete torony**). Ezzel érdemes kezdeni; a szövegek **magyarul** jelennek meg.

### 3.1. Kaland telepítése a böngészőbe (egyszer kalandonként)

1. Indítsa el a játékot (2. fejezet): `run-player.bat` → böngésző: `http://localhost:5173`.
2. A kezdőképernyőn válassza az **A fekete torony (bemutató)** kalandot, **vagy** közvetlenül írja be a címsorba:

   ```text
   http://localhost:5173/?install=black_tower
   ```

3. Olvassa el a rövid **telepítési / figyelmeztető** szöveget.
4. Pipálja az **elfogadást** (ha van jelölőnégyzet).
5. Kattintson a **Folytatás** gombra.
6. Várjon, míg a letöltés kész. Utána a kaland **ezen a gépen, ebben a böngészőben** megmarad (mentés is).

Ha később **új verziót** kaptak ugyanabból a kalandból, a menüben vagy a fejlesztői részben lehet **újratelepítés**; egyébként elég egyszer telepíteni.

### 3.2. Játékmenet — első lépések

1. A főmenüben válassza a **Kaland indítása** lehetőséget.
2. **Kamera nélküli próba** (asztali gépen ajánlott):
   - A képernyő alján kattintson a **Szkennelés szimulálása** gombra.
   - Válassza a listából például a `BT-GROUNDS` kódot.
   - Így QR-kód nyomtatása nélkül is léphet helyszínekre.

3. Tipikus bemutató út (szimulált szkenneléssel):
   - `BT-GROUNDS` (udvar) → `BT-LIBRARY` (könyvtár)
   - `BT-BOOK` (könyv, kulcs + időzítő) → `BT-SWORD` (kard) → `BT-RUNE` (rejtvény: pl. **fekete torony**)
   - Várjon, míg a rúnák „elülnek” (kb. 2 perc), majd: `BT-CRYPT` (ork harc) → `BT-CROWN` (korona, vége).

A többi helyszín kódját az `adventures\black_tower\adventure.yaml` fájlban találja (`BT-` előtag).

### 3.3. Másik beépített kaland (angol POC)

| Kaland neve | Mit írjon a böngésző címsorába (telepítéshez) |
|-------------|-----------------------------------------------|
| A fekete torony (bemutató) | `http://localhost:5173/?install=black_tower` |
| Zárt kapu (rövid angol POC) | `http://localhost:5173/?install=poc_gate` |

QR-kód készítő programba a **telepítő** szöveg (nem a helyszín): `BT-INSTALL` illetve `POC-INSTALL`.

---

## 4. Studio (kaland szerkesztése) — opcionális

Csak akkor kell, ha **saját** kalandot ír vagy szerkeszt YAML fájlokat grafikus felületen.

1. **Fájlkezelő** → projekt mappa → **`install`**.
2. Dupla kattintás: **`run-studio.bat`** (parancssori ablak **nyitva** marad).
3. Böngésző:

   ```text
   http://localhost:5174
   ```

4. **Open…** / **Megnyitás** → válassza ki a szerkesztendő `adventure.yaml` fájlt.
5. Módosítás után **Export YAML** — csak akkor, ha a program **Valid** / érvényes állapotot jelez.

A Studio **nem** a játékosoknak készült napi indításra; a játékhoz mindig a **run-player.bat** és a **5173**-as cím kell.

---

## 5. Összefoglaló — melyik fájlt mikor?

| Cél | Fájl | Böngésző cím |
|-----|------|----------------|
| Első alkalommal ezen a gépen | `install\setup-machine.bat` | — |
| Játék | `install\run-player.bat` | http://localhost:5173 |
| Szerkesztés | `install\run-studio.bat` | http://localhost:5174 |

Minden `.bat` fájl **dupla kattintással** indul. A mellette megnyíló ablak **a játék / Studio futása alatt maradjon nyitva**.

---

## 6. Gyakori problémák

| Tünet | Mit tegyen |
|-------|------------|
| „A rendszer nem ismeri fel a node parancsot” / telepítés azonnal hibázik | A kapott csomag valószínűleg **hiányos**. Kérjen **teljes** ZIP-et (benne `install\redist\win-x64\`), vagy lépjen kapcsolatba azzal, aki a csomagot adta. |
| A böngésző nem nyit semmit | Ellenőrizze: fut-e a `run-player.bat` ablak **nyitva**? A cím pontosan `http://localhost:5173` ? |
| „Port already in use” / a port foglalt | Már fut egy másik példány. Zárjon be minden régi fekete parancsablakot, vagy indítsa újra a gépet. |
| Telepítés közben hálózati / tanúsítvány hiba | Lásd **1.3.** fejezet, vagy írjon annak, akitől a csomagot kapta. |
| Üres vagy hibás Studio | Futtassa újra **egyszer** a `setup-machine.bat`-ot, majd próbálja újra. |
| **Offline** nincs helyszínkép | A képeket a **Folytatás** (telepítés) tölti le. Régi telepítésnél: menü → törölje és telepítse újra a kalandot (vagy fejlesztői újratelepítés), **online**, majd próbálja offline. |
| **Telefonon** a QR beolvasás üres / nincs kamera | A böngésző **HTTP-n** (pl. `http://192.168…`) **nem** enged kamerát — csak **HTTPS** vagy számítógépen `localhost`. Használja a **Szkennelés szimulálását**, vagy hostolja a játékot HTTPS-en. |

Napló technikai részletekhez: `install\setup-machine.log`.

---

## 7. Ha Ön adja tovább a csomagot másnak

Ha **Ön küldi** a ZIP-et egy ismerősnek, és szeretné, hogy ne kelljen neki külön Node.js-t telepíteni:

1. Internettel rendelkező Windows gépen, a projekt mappában: dupla kattintás **`install\fetch-node-redist.bat`**.
2. Ellenőrizze: megjelent-e az `install\redist\win-x64\node.exe`.
3. A **teljes** projekt mappát (beleértve a `redist` mappát) csomagolja ZIP-be.

Részletek angolul: `install\redist\README.md`, `INSTALL.md`.

---

*Angol műszaki dokumentáció: [README.md](./README.md).*