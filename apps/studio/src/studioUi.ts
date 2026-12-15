import type { StudioSection } from "./projectContext";

export type StudioLocale = "hu" | "en";

export type StudioUi = {
  settings: {
    language: string;
    languageHu: string;
    languageEn: string;
  };
  shell: {
    brand: string;
    untitled: string;
    newProject: string;
    openFile: string;
    exportYaml: string;
    exportTitleValid: string;
    exportTitleWip: string;
    valid: string;
    validNotes: (n: number) => string;
    errors: (n: number) => string;
  };
  nav: Record<StudioSection, string>;
  common: {
    add: string;
    noneYet: string;
    remove: string;
    close: string;
    internalId: string;
    name: string;
    playerDescription: string;
    always: string;
    alwaysAvailable: string;
    none: string;
    edit: string;
  };
  validation: {
    title: string;
    validWithNotes: (n: number) => string;
    packageValid: string;
    errorsBlockExport: string;
    noIssues: string;
    validPillNotes: (n: number) => string;
    validPillOk: string;
  };
  map: {
    select: string;
    add: string;
    location: string;
    object: string;
    monster: string;
    item: string;
    passage: string;
    floor: string;
    edges: string;
    all: string;
    gameplay: string;
    passages: string;
    delete: string;
    deleteLocation: string;
    deleteObject: string;
    deleteMonster: string;
    deleteItem: string;
    fitView: string;
    resetLayout: string;
    deleteFocusedTitle: string;
    deleteFocusedDisabled: string;
    emptyFloor: string;
    exportImage: string;
    exportImageTitle: string;
    exportImageFailed: string;
    roleEntry: string;
    roleHospital: string;
  };
  sections: {
    adventure: { title: string; lead: string; theme: string; themeHint: string };
    graph: {
      title: string;
      lead: string;
      legend: {
        location: string;
        object: string;
        item: string;
        monster: string;
        contains: string;
        grantsItem: string;
        blocksEntry: string;
        randomEncounter: string;
        passage: string;
        roleEntry: string;
        roleHospital: string;
      };
    };
    copy: { title: string; lead: string; onlyOrphaned: string };
  };
};

const hu: StudioUi = {
  settings: {
    language: "Nyelv",
    languageHu: "Magyar",
    languageEn: "English",
  },
  shell: {
    brand: "QR kaland Studio",
    untitled: "Névtelen",
    newProject: "Új",
    openFile: "Megnyitás…",
    exportYaml: "YAML export",
    exportTitleValid:
      "Mentés az adventures/<mappa>/ alá a repóban (npm run dev figyeli a mappát)",
    exportTitleWip:
      "Folyamatban lévő mentés — a játékos app elutasítja, amíg a Validáció hibás",
    valid: "Érvényes",
    validNotes: (n) => `Érvényes (${n} megjegyzés)`,
    errors: (n) => `${n} hiba`,
  },
  nav: {
    adventure: "Kaland",
    locations: "Helyszínek",
    objects: "Tárgyak (helyszín)",
    items: "Tárgyak (leltár)",
    monsters: "Ellenfelek",
    timers: "Időzítők",
    events: "Események",
    conditions: "Feltételek",
    puzzles: "Rejtvények",
    qr: "QR-kódok",
    graph: "Térkép",
    floors: "Emelek",
    copy: "Játékos szövegek",
    validation: "Validáció",
  },
  common: {
    add: "Hozzáadás",
    noneYet: "Még nincs",
    remove: "Törlés",
    close: "Bezárás",
    internalId: "Belső azonosító",
    name: "Név",
    playerDescription: "Leírás a játékosnak",
    always: "Mindig",
    alwaysAvailable: "Mindig elérhető",
    none: "Nincs",
    edit: "Szerkesztés",
  },
  validation: {
    title: "Validáció",
    validWithNotes: (n) => `Érvényes (${n} térkép-megjegyzés)`,
    packageValid: "A csomag érvényes",
    errorsBlockExport:
      "A hibák blokkolják a játékos appot — YAML exporttal mentheti a folyamatban lévő munkát",
    noIssues: "Nincs jelentett probléma.",
    validPillNotes: (n) => `Érvényes (${n} megjegyzés)`,
    validPillOk: "Érvényes",
  },
  map: {
    select: "Kijelölés",
    add: "Hozzáadás",
    location: "Helyszín",
    object: "Objektum",
    monster: "Ellenfél",
    item: "Tárgy",
    passage: "Átjáró",
    floor: "Emelet",
    edges: "Élek",
    all: "Mind",
    gameplay: "Játék",
    passages: "Átjárók",
    delete: "Törlés",
    deleteLocation: "Helyszín törlése",
    deleteObject: "Objektum törlése",
    deleteMonster: "Ellenfél törlése",
    deleteItem: "Tárgy törlése",
    fitView: "Illesztés",
    resetLayout: "Elrendezés vissza",
    deleteFocusedTitle: "A kijelölt elem törlése a csomagból",
    deleteFocusedDisabled: "Jelöljön ki törölhető elemet (az egyetlen helyszín nem törölhető)",
    emptyFloor:
      "Ezen az emeleten még nincs elhelyezett elem. Váltson másik emeletre, vagy helyezzen el helyszíneket / tárgyakat a térképen.",
    exportImage: "Térkép PNG",
    exportImageTitle:
      "Aktuális emelet mentése képként: alaprajz, helyek, objektumok és a kiválasztott élek",
    exportImageFailed: "A térkép exportja nem sikerült.",
    roleEntry: "Kezdő helyszín (entry_room)",
    roleHospital: "Kórház / felépülés (hospital_room)",
  },
  sections: {
    adventure: {
      title: "Kaland",
      lead: "A csomag áttekintése. A részleteket az oldalsáv szekcióiban szerkesztheti.",
      theme: "Kártya téma",
      themeHint: "Kártyafelület: apps/web/public/themes/<név>/light és dark.",
    },
    graph: {
      title: "Térkép",
      lead: "Vizuális szerkesztés: eszköztár (Kijelölés | Hozzáadás…), átjárók, koordináták a design.layout-ban.",
      legend: {
        location: "Helyszín",
        object: "Objektum",
        item: "Tárgy",
        monster: "Ellenfél",
        contains: "Tartalmaz",
        grantsItem: "Tárgy adása",
        blocksEntry: "Belépés blokkolva",
        randomEncounter: "Véletlen találkozás",
        passage: "Átjáró (terv)",
        roleEntry: "Kezdő hely",
        roleHospital: "Kórház",
      },
    },
    copy: {
      title: "Játékos szövegek",
      lead: "A játékos appban megjelenő szövegek — beleértve azokat is, amelyek máshol nehezen találhatók.",
      onlyOrphaned: "Csak rejtett szövegek",
    },
  },
};

const en: StudioUi = {
  settings: {
    language: "Language",
    languageHu: "Magyar",
    languageEn: "English",
  },
  shell: {
    brand: "QR Adventure Studio",
    untitled: "Untitled",
    newProject: "New",
    openFile: "Open…",
    exportYaml: "Export YAML",
    exportTitleValid:
      "Save into adventures/<folder>/ in the repo so the player dev server can sync it (npm run dev watches that folder)",
    exportTitleWip:
      "Save work in progress — the player app will reject this package until Validation passes",
    valid: "Valid",
    validNotes: (n) => `Valid (${n} note${n === 1 ? "" : "s"})`,
    errors: (n) => `${n} error${n === 1 ? "" : "s"}`,
  },
  nav: {
    adventure: "Adventure",
    locations: "Locations",
    objects: "Objects",
    items: "Items",
    monsters: "Monsters",
    timers: "Timers",
    events: "Events",
    conditions: "Conditions",
    puzzles: "Puzzles",
    qr: "QR codes",
    graph: "World map",
    floors: "Map floors",
    copy: "Player copy",
    validation: "Validation",
  },
  common: {
    add: "Add",
    noneYet: "None yet",
    remove: "Remove",
    close: "Close",
    internalId: "Internal id",
    name: "Name",
    playerDescription: "Player description",
    always: "Always",
    alwaysAvailable: "Always available",
    none: "None",
    edit: "Edit",
  },
  validation: {
    title: "Validation",
    validWithNotes: (n) => `Valid (${n} map note${n === 1 ? "" : "s"})`,
    packageValid: "Package is valid",
    errorsBlockExport:
      "Errors block the player app — you can still Export YAML to save work in progress",
    noIssues: "No issues reported.",
    validPillNotes: (n) => `Valid (${n} note${n === 1 ? "" : "s"})`,
    validPillOk: "Valid",
  },
  map: {
    select: "Select",
    add: "Add",
    location: "Location",
    object: "Object",
    monster: "Monster",
    item: "Item",
    passage: "Passage",
    floor: "Floor",
    edges: "Edges",
    all: "All",
    gameplay: "Gameplay",
    passages: "Passages",
    delete: "Delete",
    deleteLocation: "Delete location",
    deleteObject: "Delete object",
    deleteMonster: "Delete monster",
    deleteItem: "Delete item",
    fitView: "Fit view",
    resetLayout: "Reset layout",
    deleteFocusedTitle: "Remove the selected map entity from the package",
    deleteFocusedDisabled: "Select a map entity to delete (cannot delete the only location)",
    emptyFloor:
      "No entities on this floor yet. Switch to another floor, or place locations and objects on the map.",
    exportImage: "Export map PNG",
    exportImageTitle:
      "Save the current floor as an image: floor plan, entities, and the selected edge layer",
    exportImageFailed: "Could not export the world map.",
    roleEntry: "Starting location (entry_room)",
    roleHospital: "Hospital / recovery (hospital_room)",
  },
  sections: {
    adventure: {
      title: "Adventure",
      lead: "Overview of your story package. Use the sidebar to edit locations, objects, and QR codes.",
      theme: "Card theme",
      themeHint: "Play card chrome: public/themes/<name>/light and dark.",
    },
    graph: {
      title: "World map",
      lead: "Build visually: toolbar Select | Add…, passages, positions in design.layout.nodes.",
      legend: {
        location: "Location",
        object: "Object",
        item: "Item",
        monster: "Monster",
        contains: "Contains",
        grantsItem: "Grants item",
        blocksEntry: "Blocks entry",
        randomEncounter: "Random encounter",
        passage: "Passage (design)",
        roleEntry: "Starting location",
        roleHospital: "Hospital",
      },
    },
    copy: {
      title: "Player copy",
      lead: "Text shown in the player app, including messages not exposed on other Studio screens.",
      onlyOrphaned: "Only hard-to-find copy",
    },
  },
};

export function getStudioUi(locale: StudioLocale): StudioUi {
  return locale === "en" ? en : hu;
}