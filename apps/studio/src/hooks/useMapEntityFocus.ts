import { useEffect } from "react";
import { entityIdFromMapNode } from "../mapNavigate";
import { useProject } from "../projectContext";

/** Select list item when user clicks a node on the world map. */
export function useMapEntityFocus(nodePrefix: string, setSelectedId: (id: string) => void): void {
  const { mapFocusNodeId, clearMapFocus } = useProject();

  useEffect(() => {
    if (!mapFocusNodeId?.startsWith(`${nodePrefix}:`)) {
      return;
    }
    const entityId = entityIdFromMapNode(mapFocusNodeId);
    if (entityId) {
      setSelectedId(entityId);
      clearMapFocus();
    }
  }, [mapFocusNodeId, nodePrefix, setSelectedId, clearMapFocus]);
}