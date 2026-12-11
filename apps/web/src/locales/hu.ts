/** Hungarian player UI strings (shell + help). */

const ui = {
  appTitle: "QR kaland",

  help: {
    open: "Súgó",
    close: "Bezárás",
  },

  settings: {
    title: "Beállítások",
    language: "Nyelv",
    theme: "Téma",
    themeLight: "Világos",
    themeDark: "Sötét",
    themeSystem: "Rendszer",
    manualQr: "Kézi QR-kód",
    manualQrHint:
      "Bekapcsolva: a QR beolvasás képernyőn megadható a kód szövege (nagy- és kisbetű nem számít).",
  },

  menu: {
    title: "Főmenü",
    introTitle: "QR kaland for MTT",
    introText:
      "Itt rövid bevezető szöveg jelenik meg — például hogy mi ez az alkalmazás, és hogyan indul egy kaland.",
    settingsSection: "Beállítások",
    adventuresSection: "Kalandok",
    subtitle: "Itt nyithatja meg a készülékére letöltött kalandokat, és folytathatja, ahol abbahagyta.",
    empty: "Még nincs kaland. Telepítsen egyet lent.",
    installNew: "Új kaland telepítése",
    continueAdventure: "Kaland folytatása",
    resetCurrent: "Aktuális kaland alaphelyzetbe",
    resetCurrentConfirm:
      "Alaphelyzetbe állítja az aktuális kalandot?\n\nA mentett előrehaladás törlődik, a letöltött csomag megmarad.",
    currentBadge: "Aktív",
    open: "Megnyitás",
    delete: "Törlés",
    deleteConfirm: (title: string) =>
      `Töröljük a „${title}” kalandot erről a készülékről?\n\nA letöltött csomag és a mentés is törlődik.`,
    saveCompleted: "Befejezve",
    saveInProgress: "Mentés — folyamatban",
    saveOnDevice: "Mentés — a készüléken",
    saveNone: "Nincs mentés",
    developerMode: "Fejlesztői mód",
    developerModeHint:
      "Bekapcsolva: szimulált szkennelés, hibakereső panel, mentés törlése, belső azonosítók.",
  },

  catalog: {
    title: "Kaland telepítése",
    hintLead: "Válasszon csomagot a letöltéshez. Telepítő QR szöveg:",
    back: "Vissza a menübe",
  },

  install: {
    loadFailedTitle: "Letöltés sikertelen",
    loadFailedGeneric: "Nem sikerült betölteni a csomag adatait.",
    preparing: "Kalandcsomag előkészítése…",
    versionLabel: "Verzió",
    languageLabel: "Nyelv",
    statRooms: (n: number) => `${n} helyszín`,
    statObjects: (n: number) => `${n} tárgy`,
    statMonsters: (n: number) => `${n} szörny`,
    beforeBegin: "Mielőtt elkezdené",
    acknowledge:
      "Megértettem, és le szeretném tölteni ezt a kalandot a készülékemre.",
    validationFailed: "Ellenőrzés sikertelen",
    continue: "Folytatás",
    saving: "Mentés a készülékre…",
    downloadFailed: "A letöltés nem sikerült.",
    allAdventures: "Összes kaland",
  },

  welcome: {
    begin: "Kaland indítása",
    back: "Vissza a menübe",
    fallbackWelcome: (title: string) => `Üdvözöljük: ${title}.`,
  },

  saveInvalid: {
    title: "A mentés nem tölthető be",
    body:
      "Az előrehaladás fájl nem illik ehhez a kalandhoz, vagy sérült. " +
      "A játékállapot nem változott. Törölheti a mentést és újrakezdheti, vagy újratelepítheti a kalandot.",
    clearSave: "Mentés törlése",
    chooseAdventure: "Kaland választása",
    corruptMessage: "A mentés hiányzik vagy nem olvasható.",
  },

  app: {
    loading: "Kaland betöltése…",
    packageUnavailable: "A kalandcsomag nem érhető el",
    loadPackageFailed: "Nem sikerült betölteni a telepített kalandcsomagot.",
    backToMenu: "Vissza a menübe",
    versionMismatch: (installed: string, pkg: string) =>
      `A telepítési rekord verziója ${installed}, a tárolt csomagé ${pkg}. Telepítse újra a menüből.`,
    clearSaveConfirm: "Törli a kaland mentett előrehaladását?",
  },

  play: {
    menu: "Beállítások",
    inventory: "Tárgyak",
    inventoryAria: (count: number) => `Tárgyak, ${count} darab`,
    map: "Térkép",
    mapAria: "Felfedezett helyek térképe",
    mapTitle: "Térkép",
    mapLead:
      "A beolvasott helyszínek körül látható a tervrajz. A jelölő az utoljára beolvasott helyszín QR-t jelzi, nem GPS-t.",
    mapYouAreHere: "itt vagy",
    mapFloor: (title: string) => `Emelet: ${title}`,
    mapUnavailable: "Ehhez a kalandhoz nincs játékostérkép.",
    hp: "ÉP",
    damage: "Sebzés",
    score: "Pont",
    yourAnswer: "Válasz",
    submit: "Beküldés",
    battle: "Harc",
    outOfAction: "Harcképtelen",
    readyTitle: "Készen áll a felfedezésre",
    readyBodyPlayer:
      "Scaneljen be egy helyszín vagy tárgy QR-kódot a kaland folytatásához.",
    readyBodyDev:
      "Scaneljen be egy helyszín vagy tárgy QR-kódot, vagy használja a szkennelés szimulálását. " +
      "Új készüléken a telepítéshez a BT-INSTALL (vagy POC-INSTALL) kód szükséges.",
    encounterHint:
      "Másik QR-kóddal elillanhat, vagy később újra beolvashatja ezt a helyszínt, " +
      "hogy lássa, elment-e az ellenfél.",
    fight: "Harc",
    simulateScan: "Szkennelés szimulálása",
    scanQr: "QR beolvasása",
    resetSave: "Mentés törlése",
    close: "Bezárás",
    carriedItems: "Nálad lévő tárgyak",
    modifierDamage: (n: number) => `+${n} sebzés`,
    modifierHp: (n: number) => `+${n} ÉP`,
    alreadyInstalled:
      "Ez a kaland már telepítve van. A játékhoz helyszín- és tárgy QR-kódokat használjon.",
    unknownInstallCode: "Ismeretlen telepítő QR-kód.",
    devOnly: "Fejlesztőnek",
    validationTitle: "Csomag ellenőrzés",
    validationPassed: (n: number) => `Sikeres (${n} megjegyzés)`,
    validationFailed: (n: number) => `Sikertelen — ${n} hiba`,
    installedVersion: "Telepített verzió",
    objectsInArea: "Tárgyak a helyszínen",
    timers: "Időzítők",
    flagsDebug: "Flagek (hibakeresés)",
    none: "Nincs",
    timerUntil: (time: string) => `(eddig: ${time})`,
    timerStateActive: "aktív",
    timerStateExpired: "lejárt",
    timerStateStopped: "leállítva",
  },

  scanner: {
    title: "QR beolvasása",
    back: "Vissza",
    starting: "Kamera indítása…",
    viewfinderHint: "Illessze a QR-kódot a keretbe",
    scanAgain: "Újra beolvasás",
    rejectedGeneric: "Ez a kód most nem használható.",
    manualEntry: "Kód kézi megadása",
    manualLabel: "Kód szövege",
    manualPlaceholder: "pl. MYAD-RAKTAR",
    manualSubmit: "Beküldés",
    insecureContext:
      "A kamera böngészőben csak biztonságos kapcsolaton működik (HTTPS), " +
      "vagy számítógépen a localhost címen. Ha telefonon a házi Wi‑Fi címét használja " +
      "(pl. 192.168.x.x), a kamera nem indul — kapcsolja be a kézi QR-kódot, " +
      "vagy tegye a játékot HTTPS-re.",
    cameraFailed:
      "A kamera nem elérhető (engedély megtagadva vagy nem támogatott). " +
      "Kapcsolja be a kézi QR-kódot, vagy próbálja a szkennelés szimulálását fejlesztői módban.",
    hint:
      "A kódok egyszerű szövegek, pl. BT-GROUNDS vagy POC-ENTRANCE. " +
      "Bármely QR-készítővel készíthet belőlük QR-képet.",
  },
};

const guide = {
  title: "Játékos útmutató",
  sections: [
    {
      title: "Mi ez?",
      paragraphs: [
        "Telefonon vagy táblagépen futó kalandjáték. Helyszínek és tárgyak QR-kódjait olvasod be; a mentés a készülékeden marad.",
      ],
    },
    {
      title: "Első indítás",
      paragraphs: [
        "Válaszd az Új kaland telepítése menüpontot, majd a listából a kívánt kalandot.",
        "Olvasd el az összefoglalót, jelöld, hogy megértetted, majd nyomj Folytatást a letöltéshez.",
        "Ezután a Kaland indítása vagy Kaland folytatása gombbal lépj be.",
        "A telepítő QR-kódot a szervező adja meg; általában az első letöltéskor kell. Ha már játszol, ezzel nem kell foglalkoznod.",
      ],
    },
    {
      title: "Hogyan játszol?",
      paragraphs: [
        "QR-kódot a játékban részt vevő szobáknál, illetve bizonyos tárgyakon ezekben a szobákban találsz. A QR beolvasása gombbal olvasd be őket — így haladsz tovább a kalandban. Keresd és olvasd be a kódokat a továbbjutáshoz.",
      ],
    },
    {
      title: "Térkép",
      paragraphs: [
        "A Térkép gomb a már felfedezett helyszínek körül mutatja az alaprajzot.",
        "A piros jelölő az utoljára beolvasott helyszínedet jelzi. Világosabb jelölő azt jelenti, hogy az adott helyen nincs több felderítetlen tárgy-QR.",
      ],
    },
    {
      title: "Rejtvények és harc",
      paragraphs: [
        "Néhol rejtvényeket kapsz; a választ az alul megjelenő szövegmezőbe írva küldheted be (Beküldés).",
        "Találkozhatsz szörnyekkel is. Némelyiknél elég, ha kivárod, míg elmegy; másokkal mindenképp meg kell küzdened. A harcot a Harc gombbal indíthatod, innentől automatikusan zajlik.",
        "Kereshetsz tárgyakat, amik segítenek — akár életerőben, akár sebzésben.",
        "Ha veszítesz, nem áll le a játék: vissza kell menned az ispotály állomásra (a térképen kereszttel jelölve). Ide akkor is visszatérhetsz egy kis feltöltődésre, ha nem halsz meg, de újratöltenéd az életerőd.",
      ],
    },
    {
      title: "Ha nem megy a kamera",
      paragraphs: [
        "A Beállítások panelen (☰) kapcsold be a Kézi QR-kód opciót.",
        "A beolvasás képernyőn válaszd a Kód kézi megadása lehetőséget, és írd be a kód szövegét (kis- és nagybetű mindegy).",
      ],
    },
    {
      title: "Beállítások és mentés",
      paragraphs: [
        "Tárgyak — itt találod a menet közben felvett tárgyaidat.",
        "Kaland folytatása — visszatérhetsz az aktuális kalandodhoz.",
        "Aktuális kaland alaphelyzetbe — törli az előrehaladást, a letöltött csomag megmarad.",
        "Törlés — a kaland és a mentés eltűnik erről a készülékről.",
      ],
    },
    {
      title: "Nyelv",
      paragraphs: [
        "A beállításokban magyar és angol között, valamint világos, sötét és rendszer témát választhatsz. A kaland szövege a szerző nyelvén marad.",
      ],
    },
  ],
};

export type HuUiStrings = typeof ui;

export const huPack = {
  id: "hu",
  label: "Magyar",
  abbr: "HUN",
  ui,
  guide,
};
