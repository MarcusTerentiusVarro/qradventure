/** English player UI strings (shell + help). */

import type { LocalePack, UiStrings } from "./types.js";

const ui: UiStrings = {
  appTitle: "QR Adventure",

  help: {
    open: "Help",
    close: "Close",
  },

  settings: {
    title: "Settings",
    language: "Language",
    theme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    manualQr: "Manual QR codes",
    manualQrHint:
      "When on, the scan screen lets you type a code (letters are not case-sensitive).",
  },

  menu: {
    title: "Main menu",
    introTitle: "QR Adventure for MTT",
    introText:
      "On-site QR codes drive the story. Install a new package from the server list (e.g. KÖMT), or open an adventure already on this device.",
    settingsSection: "Settings",
    adventuresSection: "Adventures",
    subtitle: "Open adventures saved on this device and pick up where you left off.",
    empty: "No adventures yet. Install one below.",
    installNew: "Install a new adventure",
    continueAdventure: "Continue adventure",
    resetCurrent: "Reset current adventure",
    resetCurrentConfirm:
      "Reset the current adventure?\n\nSaved progress will be deleted; the downloaded package stays.",
    currentBadge: "Active",
    open: "Open",
    delete: "Remove",
    deleteConfirm: (title: string) =>
      `Remove “${title}” from this device?\n\nThe download and save will both be deleted.`,
    saveCompleted: "Completed",
    saveInProgress: "Save — in progress",
    saveOnDevice: "Save — on device",
    saveNone: "No save",
    developerMode: "Developer mode",
    developerModeHint:
      "When on: simulated scanning, debug panel, clear save, internal ids.",
  },

  catalog: {
    title: "Install adventure",
    hintLead: "Adventures are hosted in this app. Pick one to download to your device.",
    back: "Back to menu",
  },

  install: {
    loadFailedTitle: "Download failed",
    loadFailedGeneric: "Could not load package details.",
    preparing: "Preparing adventure package…",
    versionLabel: "Version",
    languageLabel: "Language",
    statRooms: (n: number) => `${n} location${n === 1 ? "" : "s"}`,
    statObjects: (n: number) => `${n} object${n === 1 ? "" : "s"}`,
    statMonsters: (n: number) => `${n} monster${n === 1 ? "" : "s"}`,
    beforeBegin: "Before you begin",
    acknowledge: "I understand and want to download this adventure to my device.",
    validationFailed: "Validation failed",
    continue: "Continue",
    saving: "Saving to device…",
    downloadFailed: "Download failed.",
    allAdventures: "All adventures",
  },

  welcome: {
    begin: "Begin adventure",
    back: "Back to menu",
    fallbackWelcome: (title: string) => `Welcome to ${title}.`,
  },

  saveInvalid: {
    title: "Save could not be loaded",
    body:
      "Progress does not match this adventure or is corrupt. " +
      "Game state was not changed. Clear the save and restart, or reinstall the adventure.",
    clearSave: "Clear save",
    chooseAdventure: "Choose adventure",
    corruptMessage: "Save is missing or unreadable.",
  },

  app: {
    loading: "Loading adventure…",
    packageUnavailable: "Adventure package unavailable",
    loadPackageFailed: "Could not load the installed adventure package.",
    backToMenu: "Back to menu",
    versionMismatch: (installed: string, pkg: string) =>
      `Install record version is ${installed}, stored package is ${pkg}. Reinstall from the menu.`,
    clearSaveConfirm: "Delete saved progress for this adventure?",
    uiErrorTitle: "Something went wrong",
    uiErrorMessage:
      "The screen could not load. Restart the dev server or hard-refresh the page (Ctrl+Shift+R) if an older build was still running.",
    uiErrorReload: "Reload page",
  },

  play: {
    menu: "Settings",
    inventory: "Items",
    inventoryAria: (count: number) => `Items, ${count} carried`,
    map: "Map",
    mapAria: "Map of discovered locations",
    mapTitle: "Map",
    mapLead:
      "The floor plan appears in circles around locations you have scanned. The marker is your last location QR, not GPS.",
    mapLayerTabs: "Map type",
    mapTabFloor: "Floor plan",
    mapTabGeo: "Real map",
    geoMapEmpty:
      "Discover locations by scanning room QR codes. Places with author-set coordinates appear here.",
    geoPrivacyNotice:
      "This map shows fixed coordinates from the adventure design, not your device GPS. Map tiles load from the network (OpenStreetMap).",
    mapYouAreHere: "you are here",
    mapFloor: (title: string) => `Floor: ${title}`,
    mapUnavailable: "This adventure has no player map.",
    hp: "HP",
    damage: "Damage",
    score: "Score",
    yourAnswer: "Your answer",
    submit: "Submit",
    battle: "Combat",
    outOfAction: "Out of action",
    readyTitle: "Ready to explore",
    readyBodyPlayer: "Scan a location or object QR code to continue the adventure.",
    readyBodyDev:
      "Scan a location or object QR, or use simulated scan. " +
      "On a new device, open the app home page and install an adventure from the catalog.",
    encounterHint:
      "You can scan another QR to slip away, or scan this location again later " +
      "to see whether the foe has left.",
    fight: "Fight",
    simulateScan: "Simulate scan",
    scanQr: "Scan QR",
    resetSave: "Clear save",
    close: "Close",
    carriedItems: "Items you carry",
    modifierDamage: (n: number) => `+${n} damage`,
    modifierHp: (n: number) => `+${n} HP`,
    adventureQrUseApp:
      "That code is for installing adventures in the app menu, not during play. Open the app home page and use Install a new adventure.",
    devOnly: "Dev",
    validationTitle: "Package check",
    validationPassed: (n: number) => `Passed (${n} note${n === 1 ? "" : "s"})`,
    validationFailed: (n: number) => `Failed — ${n} error${n === 1 ? "" : "s"}`,
    installedVersion: "Installed version",
    objectsInArea: "Objects here",
    timers: "Timers",
    flagsDebug: "Flags (debug)",
    none: "None",
    timerUntil: (time: string) => `(until ${time})`,
    timerStateActive: "active",
    timerStateExpired: "expired",
    timerStateStopped: "stopped",
  },

  scanner: {
    title: "Scan QR",
    back: "Back",
    starting: "Starting camera…",
    viewfinderHint: "Place the QR code in the frame",
    scanAgain: "Scan again",
    rejectedGeneric: "This code cannot be used right now.",
    manualEntry: "Enter code manually",
    manualLabel: "Code text",
    manualPlaceholder: "e.g. MYAD-STORE",
    manualSubmit: "Submit",
    insecureContext:
      "The camera only works on a secure connection (HTTPS) or localhost on a computer. " +
      "On phone over home Wi‑Fi (e.g. 192.168.x.x), enable manual QR entry or host over HTTPS.",
    cameraFailed:
      "Camera unavailable (permission denied or not supported). " +
      "Enable manual QR codes, or use simulated scan in developer mode.",
    hint:
      "Codes are plain text, e.g. BT-GROUNDS or POC-ENTRANCE. " +
      "Any QR generator can turn them into images.",
  },
};

const guide = {
  title: "Player guide",
  sections: [
    {
      title: "What is this?",
      paragraphs: [
        "An adventure game on your phone or tablet. You scan QR codes on locations and objects; your progress is saved on this device.",
      ],
    },
    {
      title: "Getting started",
      paragraphs: [
        "An organiser may give you an entry QR that opens this app in the browser.",
        "Tap Install a new adventure and pick one from the server catalog.",
        "Read the summary, confirm you understand it, then tap Continue to download.",
        "Then use Open or Continue adventure from the menu.",
      ],
    },
    {
      title: "How to play",
      paragraphs: [
        "You will find QR codes on rooms that are part of the game, and on certain objects in those rooms. Tap Scan QR to read them — that is how you move forward. Look for codes and scan them to progress.",
      ],
    },
    {
      title: "Map",
      paragraphs: [
        "The Map button shows the floor plan around places you have already discovered.",
        "The red marker is the last location you scanned. A lighter marker means there are no unscanned object QR codes left in that room.",
        "Some adventures also offer a Real map tab with OpenStreetMap when the author set coordinates for locations.",
      ],
    },
    {
      title: "Puzzles and combat",
      paragraphs: [
        "Sometimes you get puzzles; type your answer in the text field at the bottom and tap Submit.",
        "You may meet monsters. Some leave if you wait; others you must fight. Tap Fight to start combat — it then runs automatically.",
        "You can find items that help — with health or damage.",
        "If you lose, the game does not end: go back to the hospital (marked with a cross on the map). You can also return there to recover a little health even if you did not die.",
      ],
    },
    {
      title: "If the camera does not work",
      paragraphs: [
        "In Settings (☰), turn on Manual QR codes.",
        "On the scan screen, choose Enter code manually and type the code (uppercase and lowercase do not matter).",
      ],
    },
    {
      title: "Menu and saves",
      paragraphs: [
        "Inventory — items you have picked up during the adventure.",
        "Continue adventure — return to your current adventure.",
        "Reset current adventure — clears progress; the downloaded package stays on the device.",
        "Delete — removes the adventure and save from this device.",
      ],
    },
    {
      title: "Language",
      paragraphs: [
        "In Settings you can choose language, theme (light, dark, or system), and other options. Adventure text stays in the language the author wrote.",
      ],
    },
  ],
};

export const enPack = {
  id: "en",
  label: "English",
  abbr: "ENG",
  ui,
  guide,
} satisfies LocalePack;
