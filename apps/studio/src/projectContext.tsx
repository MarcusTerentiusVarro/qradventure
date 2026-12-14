import {
  validateAdventurePackage,
  type AdventurePackage,
  type ValidationResult,
} from "@qr-adventure/engine";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createBlankAdventure } from "./blankAdventure";
import {
  clearDesignLayoutNodes,
  ensureDesignNodePosition,
  patchDesignNode,
  removeDesignNode,
} from "./designPatch";
import { parsePackageYaml } from "./yaml-io";

export type StudioSection =
  | "adventure"
  | "locations"
  | "objects"
  | "items"
  | "monsters"
  | "timers"
  | "events"
  | "conditions"
  | "puzzles"
  | "qr"
  | "graph"
  | "floors"
  | "copy"
  | "validation";

interface ProjectContextValue {
  pkg: AdventurePackage;
  fileName: string | null;
  dirty: boolean;
  validation: ValidationResult;
  section: StudioSection;
  setSection: (s: StudioSection) => void;
  /** Set by world map node click; entity list sections consume via useMapEntityFocus. */
  mapFocusNodeId: string | null;
  openMapFocus: (nodeId: string, section: StudioSection) => void;
  clearMapFocus: () => void;
  /** Call after renaming an entity id so map focus follows the new node key. */
  remapMapFocusAfterEntityRename: (
    kind: "room" | "object" | "monster" | "item",
    oldEntityId: string,
    newEntityId: string,
  ) => void;
  patchDesignLayoutNode: (nodeId: string, position: { x: number; y: number }) => void;
  removeDesignLayoutNode: (nodeId: string) => void;
  resetDesignLayout: () => void;
  ensureDesignNode: (nodeId: string) => void;
  setPackage: (pkg: AdventurePackage) => void;
  updatePackage: (fn: (prev: AdventurePackage) => AdventurePackage) => void;
  newProject: () => void;
  loadYaml: (text: string, fileName: string) => void;
  markSaved: (fileName: string) => void;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [pkg, setPkgState] = useState<AdventurePackage>(() => createBlankAdventure());
  const [fileName, setFileName] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [section, setSection] = useState<StudioSection>("adventure");
  const [mapFocusNodeId, setMapFocusNodeId] = useState<string | null>(null);

  const validation = useMemo(() => validateAdventurePackage(pkg), [pkg]);

  const openMapFocus = useCallback((nodeId: string, targetSection: StudioSection) => {
    setSection(targetSection);
    setMapFocusNodeId(nodeId);
  }, []);

  const clearMapFocus = useCallback(() => {
    setMapFocusNodeId(null);
  }, []);

  const remapMapFocusAfterEntityRename = useCallback(
    (kind: "room" | "object" | "monster" | "item", oldEntityId: string, newEntityId: string) => {
      const oldKey = `${kind}:${oldEntityId}`;
      const newKey = `${kind}:${newEntityId}`;
      setMapFocusNodeId((focus) => (focus === oldKey ? newKey : focus));
    },
    [],
  );

  const setPackage = useCallback((next: AdventurePackage) => {
    setPkgState(next);
    setDirty(true);
  }, []);

  const updatePackage = useCallback((fn: (prev: AdventurePackage) => AdventurePackage) => {
    setPkgState((prev) => {
      const next = fn(prev);
      return next;
    });
    setDirty(true);
  }, []);

  const patchDesignLayoutNode = useCallback(
    (nodeId: string, position: { x: number; y: number }) => {
      updatePackage((p) => patchDesignNode(p, nodeId, position));
    },
    [updatePackage],
  );

  const removeDesignLayoutNode = useCallback(
    (nodeId: string) => {
      updatePackage((p) => removeDesignNode(p, nodeId));
    },
    [updatePackage],
  );

  const resetDesignLayout = useCallback(() => {
    updatePackage((p) => clearDesignLayoutNodes(p));
  }, [updatePackage]);

  const ensureDesignNode = useCallback(
    (nodeId: string) => {
      updatePackage((p) => ensureDesignNodePosition(p, nodeId));
    },
    [updatePackage],
  );

  const newProject = useCallback(() => {
    setPkgState(createBlankAdventure());
    setFileName(null);
    setDirty(false);
    setSection("adventure");
  }, []);

  const loadYaml = useCallback((text: string, name: string) => {
    setPkgState(parsePackageYaml(text));
    setFileName(name);
    setDirty(false);
    setSection("adventure");
  }, []);

  const markSaved = useCallback((name: string) => {
    setFileName(name);
    setDirty(false);
  }, []);

  const value: ProjectContextValue = {
    pkg,
    fileName,
    dirty,
    validation,
    section,
    setSection,
    mapFocusNodeId,
    openMapFocus,
    clearMapFocus,
    remapMapFocusAfterEntityRename,
    patchDesignLayoutNode,
    removeDesignLayoutNode,
    resetDesignLayout,
    ensureDesignNode,
    setPackage,
    updatePackage,
    newProject,
    loadYaml,
    markSaved,
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject(): ProjectContextValue {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error("useProject must be used within ProjectProvider");
  }
  return ctx;
}