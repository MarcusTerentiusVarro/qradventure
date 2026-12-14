import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type EdgeMouseHandler,
  type NodeDragHandler,
  type NodeMouseHandler,
  type OnPaneClick,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildAdventureGraph } from "../adventureGraph";
import {
  addItemOnMap,
  addMonsterOnMap,
  addObjectOnMap,
  addRoomOnMap,
  deleteMapEntityPreservingLayout,
  removeEntityFromMapLayout,
  type FlowPoint,
  type LiveMapPositions,
  type MonsterPlacementMode,
} from "../mapEntityMutations";
import {
  addPassageLink,
  getPassageLinkById,
  patchPassageLink,
  removePassageLink,
} from "../designPassageLinks";
import {
  filterGraphByFloor,
  floorsEnabled,
  listFloors,
  resolveActiveFloorId,
} from "../designFloors";
import {
  buildFlowEdges,
  buildFlowNodes,
  flowPositionToLayoutCenter,
  getFloorPlanBackdrop,
  LARGE_MAP_NODE_THRESHOLD,
  type MapEdgeLayer,
  type MapFlowEdgeData,
} from "../mapFlow";
import {
  entityIdFromMapNode,
  parseMapNodeId,
  sectionForMapNode,
} from "../mapNavigate";
import { MAP_FLOW_EXTENT, mapFlowCenterToNormalized } from "../mapLayoutCoords";
import { MAP_VIEW_FIT_PADDING, mapReferenceBounds } from "../mapViewport";
import { downloadPngDataUrl, exportWorldMapPng } from "../exportWorldMapImage";
import { createQrMappingForTarget } from "../qrAutoMapping";
import { entityHasQrMapping } from "../qrCoverage";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";
import { FloorPlanBackdrop } from "./FloorPlanBackdrop";
import { MapEntityNode } from "./MapEntityNode";
import { MapMonsterPlacementDialog } from "./MapMonsterPlacementDialog";
import { MapNodeContextMenu } from "./MapNodeContextMenu";
import { MapEntityEditor } from "./MapEntityEditor";
import { PassageLinkEditor } from "./PassageLinkEditor";

const nodeTypes = { mapEntity: MapEntityNode };

export type MapTool =
  | "select"
  | "connectPassage"
  | "addRoom"
  | "addObject"
  | "addMonster"
  | "addItem";

function WorldMapFlowInner() {
  const ui = useStudioUi();
  const {
    pkg,
    updatePackage,
    openMapFocus,
    patchDesignLayoutNode,
    resetDesignLayout,
    remapMapFocusAfterEntityRename,
  } = useProject();
  const { fitBounds, getEdges, getNode, getNodes, screenToFlowPosition } = useReactFlow();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [mapExporting, setMapExporting] = useState(false);
  const [layer, setLayer] = useState<MapEdgeLayer>("all");
  const [mapTool, setMapTool] = useState<MapTool>("select");
  const [targetRoomId, setTargetRoomId] = useState<string | null>(null);
  const [targetObjectId, setTargetObjectId] = useState<string | null>(null);
  const [monsterDialog, setMonsterDialog] = useState<{
    roomId: string;
    center: FlowPoint;
  } | null>(null);
  const [contextMenu, setContextMenu] = useState<{ nodeId: string; x: number; y: number } | null>(
    null,
  );
  const [passageFromNodeId, setPassageFromNodeId] = useState<string | null>(null);
  const [selectedPassageLinkId, setSelectedPassageLinkId] = useState<string | null>(null);
  const [selectedEntityNodeId, setSelectedEntityNodeId] = useState<string | null>(null);
  const [activeFloorId, setActiveFloorId] = useState<string | null>(null);

  const resolvedFloorId = useMemo(
    () => resolveActiveFloorId(pkg, activeFloorId),
    [pkg, activeFloorId],
  );
  const mapViewKey = `${pkg.adventure.id}:${resolvedFloorId}`;
  const placementFloor = floorsEnabled(pkg) ? resolvedFloorId : undefined;

  const mapPlacementOptions = useCallback(() => {
    const livePositions: LiveMapPositions = {};
    for (const node of getNodes()) {
      if (parseMapNodeId(node.id)) {
        livePositions[node.id] = { x: node.position.x, y: node.position.y };
      }
    }
    return { livePositions };
  }, [getNodes]);

  useEffect(() => {
    setActiveFloorId(null);
  }, [pkg.adventure.id]);

  const graph = useMemo(() => {
    const full = buildAdventureGraph(pkg);
    return filterGraphByFloor(pkg, full, resolvedFloorId);
  }, [pkg, resolvedFloorId]);
  const mapIsEmpty = graph.nodes.length === 0;
  const largeMap = graph.nodes.length > LARGE_MAP_NODE_THRESHOLD;
  const flowNodes = useMemo(() => buildFlowNodes(graph, pkg), [graph, pkg]);
  const flowEdges = useMemo(
    () => buildFlowEdges(graph, layer, selectedPassageLinkId),
    [graph, layer, selectedPassageLinkId],
  );
  const selectedPassageLink = selectedPassageLinkId
    ? getPassageLinkById(pkg, selectedPassageLinkId)
    : null;

  const [nodes, setNodes, onNodesChange] = useNodesState(flowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(flowEdges);

  useEffect(() => {
    setNodes((current) => {
      if (current.length === 0) {
        return flowNodes;
      }
      return flowNodes.map((incoming) => {
        const prev = current.find((n) => n.id === incoming.id);
        const selected = selectedEntityNodeId === incoming.id;
        if (prev?.dragging) {
          return { ...incoming, position: prev.position, dragging: true, selected };
        }
        return { ...incoming, selected };
      });
    });
  }, [flowNodes, selectedEntityNodeId, setNodes]);

  useEffect(() => {
    setEdges(flowEdges);
  }, [flowEdges, setEdges]);

  const fitMapCanvas = useCallback(() => {
    void fitBounds(mapReferenceBounds(pkg, resolvedFloorId), {
      padding: MAP_VIEW_FIT_PADDING,
      duration: 200,
    });
  }, [fitBounds, pkg, resolvedFloorId]);

  /** Re-frame when adventure, floor, or visible node set changes (avoids blank canvas after load / floor switch). */
  useEffect(() => {
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled) {
        return;
      }
      void fitBounds(mapReferenceBounds(pkg, resolvedFloorId), {
        padding: MAP_VIEW_FIT_PADDING,
        duration: mapIsEmpty ? 0 : 200,
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [mapViewKey, flowNodes.length, mapIsEmpty, fitBounds, pkg, resolvedFloorId]);

  const selectTool = useCallback((tool: MapTool) => {
    setMapTool(tool);
    setPassageFromNodeId(null);
    setSelectedPassageLinkId(null);
    setSelectedEntityNodeId(null);
    if (tool === "select") {
      setTargetRoomId(null);
      setTargetObjectId(null);
    }
    if (tool === "connectPassage") {
      setLayer("passages");
    }
    if (tool !== "addObject" && tool !== "addMonster" && tool !== "connectPassage") {
      setTargetRoomId(null);
    }
    if (tool !== "addItem") {
      setTargetObjectId(null);
    }
  }, []);

  const onNodeClick: NodeMouseHandler = useCallback(
    (event, node) => {
      event.stopPropagation();
      const parsed = parseMapNodeId(node.id);
      if (!parsed) {
        return;
      }

      if (mapTool === "addObject" && parsed.kind === "room") {
        setTargetRoomId(parsed.entityId);
        return;
      }
      if (mapTool === "addMonster" && parsed.kind === "room") {
        setTargetRoomId(parsed.entityId);
        return;
      }
      if (mapTool === "addItem" && parsed.kind === "object") {
        setTargetObjectId(parsed.entityId);
        return;
      }

      if (mapTool === "connectPassage" && parsed.kind === "room") {
        if (!passageFromNodeId) {
          setPassageFromNodeId(node.id);
          return;
        }
        if (passageFromNodeId === node.id) {
          setPassageFromNodeId(null);
          return;
        }
        const created = addPassageLink(pkg, passageFromNodeId, node.id);
        setPassageFromNodeId(null);
        if (created) {
          updatePackage(() => created.pkg);
          setSelectedPassageLinkId(created.linkId);
        }
        return;
      }

      if (mapTool !== "select") {
        return;
      }

      setSelectedEntityNodeId(node.id);
      setSelectedPassageLinkId(null);
    },
    [mapTool, passageFromNodeId, pkg, updatePackage],
  );

  const onEdgeClick: EdgeMouseHandler = useCallback(
    (_event, edge) => {
      const data = edge.data as MapFlowEdgeData | undefined;
      if (data?.kind !== "passage" || !data.passageLinkId) {
        return;
      }
      if (mapTool !== "select" && mapTool !== "connectPassage") {
        return;
      }
      setSelectedPassageLinkId(data.passageLinkId);
      setSelectedEntityNodeId(null);
      setMapTool("select");
      setPassageFromNodeId(null);
    },
    [mapTool],
  );

  const onEdgeContextMenu: EdgeMouseHandler = useCallback(
    (event, edge) => {
      event.preventDefault();
      const data = edge.data as MapFlowEdgeData | undefined;
      if (data?.kind !== "passage" || !data.passageLinkId) {
        return;
      }
      if (!window.confirm("Delete this passage link?")) {
        return;
      }
      updatePackage((p) => removePassageLink(p, data.passageLinkId!));
      setSelectedPassageLinkId(null);
    },
    [updatePackage],
  );

  const onNodeContextMenu: NodeMouseHandler = useCallback(
    (event, node) => {
      event.preventDefault();
      if (mapTool !== "select") {
        return;
      }
      setContextMenu({ nodeId: node.id, x: event.clientX, y: event.clientY });
    },
    [mapTool],
  );

  const onPaneClick: OnPaneClick = useCallback(
    (event) => {
      if (mapTool === "select") {
        setSelectedPassageLinkId(null);
        setSelectedEntityNodeId(null);
        return;
      }
      const center = screenToFlowPosition({ x: event.clientX, y: event.clientY });

      if (mapTool === "addRoom") {
        const created = addRoomOnMap(pkg, center, undefined, placementFloor, mapPlacementOptions());
        updatePackage(() => created.pkg);
        return;
      }

      if (mapTool === "addObject") {
        if (!targetRoomId) {
          window.alert("Click a location (room) node first, then click the map to place the object.");
          return;
        }
        const created = addObjectOnMap(
          pkg,
          targetRoomId,
          center,
          undefined,
          placementFloor,
          mapPlacementOptions(),
        );
        if (!created) {
          return;
        }
        updatePackage(() => created.pkg);
        return;
      }

      if (mapTool === "addItem") {
        if (!targetObjectId) {
          window.alert("Click an object node first, then click the map to place the item.");
          return;
        }
        const created = addItemOnMap(
          pkg,
          targetObjectId,
          center,
          undefined,
          placementFloor,
          mapPlacementOptions(),
        );
        if (!created) {
          return;
        }
        updatePackage(() => created.pkg);
        return;
      }

      if (mapTool === "addMonster") {
        if (!targetRoomId) {
          window.alert("Click a location (room) node first, then click the map to place the monster.");
          return;
        }
        setMonsterDialog({ roomId: targetRoomId, center });
      }
    },
    [
      mapTool,
      pkg,
      screenToFlowPosition,
      placementFloor,
      targetObjectId,
      targetRoomId,
      updatePackage,
      mapPlacementOptions,
    ],
  );

  const confirmMonster = useCallback(
    (mode: MonsterPlacementMode) => {
      if (!monsterDialog) {
        return;
      }
      const roomId = mode === "definition" ? undefined : monsterDialog.roomId;
      const created = addMonsterOnMap(
        pkg,
        monsterDialog.center,
        mode,
        roomId,
        undefined,
        placementFloor,
        mapPlacementOptions(),
      );
      setMonsterDialog(null);
      if (!created) {
        return;
      }
      updatePackage(() => created.pkg);
    },
    [monsterDialog, mapPlacementOptions, placementFloor, pkg, updatePackage],
  );

  const onNodeDragStop: NodeDragHandler = useCallback(
    (_event, node) => {
      if (mapTool !== "select") {
        return;
      }
      const latest = getNode(node.id) ?? node;
      const center = flowPositionToLayoutCenter(latest.position);
      patchDesignLayoutNode(node.id, mapFlowCenterToNormalized(center));
    },
    [getNode, mapTool, patchDesignLayoutNode],
  );

  const onFitView = useCallback(() => {
    fitMapCanvas();
  }, [fitMapCanvas]);

  const onExportMapImage = useCallback(async () => {
    if (mapExporting) {
      return;
    }
    setMapExporting(true);
    try {
      const floorBounds = floorsEnabled(pkg)
        ? mapReferenceBounds(pkg, resolvedFloorId)
        : graph.nodes.length > 0
          ? null
          : mapReferenceBounds(pkg, resolvedFloorId);
      const dataUrl = await exportWorldMapPng({
        nodes: getNodes(),
        edges: getEdges(),
        floorBounds,
        floorPlan: floorsEnabled(pkg) ? getFloorPlanBackdrop(pkg, resolvedFloorId) : null,
      });
      const floorSlug = (resolvedFloorId || "map").replace(/[^a-z0-9]+/gi, "_");
      const adventureSlug = (pkg.adventure.id || "adventure").replace(/[^a-z0-9]+/gi, "_");
      downloadPngDataUrl(dataUrl, `${adventureSlug}-${floorSlug}-map.png`);
    } catch (err) {
      console.error("World map export failed:", err);
      const detail = err instanceof Error ? err.message : String(err);
      window.alert(`${ui.map.exportImageFailed}\n\n${detail}`);
    } finally {
      setMapExporting(false);
    }
  }, [
    getEdges,
    getNodes,
    graph.nodes.length,
    mapExporting,
    pkg,
    resolvedFloorId,
    ui.map.exportImageFailed,
  ]);

  const onResetLayout = useCallback(() => {
    if (
      !window.confirm(
        "Clear all saved map positions (design.layout.nodes)? Passage links are kept. Auto-layout preview returns until you drag again.",
      )
    ) {
      return;
    }
    resetDesignLayout();
    requestAnimationFrame(() => {
      fitMapCanvas();
    });
  }, [resetDesignLayout, fitMapCanvas]);

  const canDeleteFocused = useMemo(() => {
    if (!selectedEntityNodeId) {
      return false;
    }
    const parsed = parseMapNodeId(selectedEntityNodeId);
    if (!parsed) {
      return false;
    }
    if (parsed.kind === "room" && pkg.rooms.length <= 1) {
      return false;
    }
    return true;
  }, [pkg.rooms.length, selectedEntityNodeId]);

  const deleteFocusedLabel = useMemo(() => {
    const parsed = selectedEntityNodeId ? parseMapNodeId(selectedEntityNodeId) : null;
    if (!parsed) {
      return ui.map.delete;
    }
    switch (parsed.kind) {
      case "room":
        return ui.map.deleteLocation;
      case "object":
        return ui.map.deleteObject;
      case "monster":
        return ui.map.deleteMonster;
      case "item":
        return ui.map.deleteItem;
      default:
        return ui.map.delete;
    }
  }, [
    selectedEntityNodeId,
    ui.map.delete,
    ui.map.deleteItem,
    ui.map.deleteLocation,
    ui.map.deleteMonster,
    ui.map.deleteObject,
  ]);

  const onDeleteFocused = useCallback(() => {
    if (!selectedEntityNodeId || !canDeleteFocused) {
      return;
    }
    const entityLabel = entityIdFromMapNode(selectedEntityNodeId) ?? selectedEntityNodeId;
    if (
      !window.confirm(
        `Delete “${entityLabel}” from the adventure package? This cannot be undone.`,
      )
    ) {
      return;
    }
    const live = mapPlacementOptions().livePositions;
    updatePackage(
      (p) => deleteMapEntityPreservingLayout(p, selectedEntityNodeId, live) ?? p,
    );
    setSelectedEntityNodeId(null);
  }, [canDeleteFocused, mapPlacementOptions, selectedEntityNodeId, updatePackage]);

  const targetRoomTitle = targetRoomId
    ? (pkg.rooms.find((r) => r.id === targetRoomId)?.title ?? targetRoomId)
    : null;
  const targetObjectTitle = targetObjectId
    ? (pkg.objects.find((o) => o.id === targetObjectId)?.title ?? targetObjectId)
    : null;

  const toolHint =
    mapTool === "addRoom"
      ? "Click the map to add a location."
      : mapTool === "addObject"
        ? targetRoomTitle
          ? `Placing object in “${targetRoomTitle}” — click the map.`
          : "Click a location node, then click the map."
        : mapTool === "addMonster"
          ? targetRoomTitle
            ? `Monster for “${targetRoomTitle}” — click the map.`
            : "Click a location node, then click the map."
          : mapTool === "addItem"
            ? targetObjectTitle
              ? `Item for “${targetObjectTitle}” — click the map.`
              : "Click an object node, then click the map."
            : mapTool === "connectPassage"
              ? passageFromNodeId
                ? "Click the second location to connect. Click the same node again to cancel."
                : "Click two location nodes to add a passage (design.layout.links)."
              : "Drag nodes to save positions. Click passage lines to edit. Right-click for menus.";

  return (
    <div className="map-flow-wrap">
      <div className="map-flow-toolbar panel">
        <button
          type="button"
          className={`btn small${mapTool === "select" ? " primary" : ""}`}
          onClick={() => selectTool("select")}
        >
          {ui.map.select}
        </button>
        <span className="map-flow-toolbar-pipe" aria-hidden>
          |
        </span>
        <span className="map-flow-toolbar-label">{ui.map.add}</span>
        <button
          type="button"
          className={`btn small${mapTool === "addRoom" ? " primary" : ""}`}
          onClick={() => selectTool("addRoom")}
        >
          {ui.map.location}
        </button>
        <button
          type="button"
          className={`btn small${mapTool === "addObject" ? " primary" : ""}`}
          onClick={() => selectTool("addObject")}
        >
          {ui.map.object}
        </button>
        <button
          type="button"
          className={`btn small${mapTool === "addMonster" ? " primary" : ""}`}
          onClick={() => selectTool("addMonster")}
        >
          {ui.map.monster}
        </button>
        <button
          type="button"
          className={`btn small${mapTool === "addItem" ? " primary" : ""}`}
          onClick={() => selectTool("addItem")}
        >
          {ui.map.item}
        </button>
        <button
          type="button"
          className={`btn small${mapTool === "connectPassage" ? " primary" : ""}`}
          onClick={() => selectTool("connectPassage")}
        >
          {ui.map.passage}
        </button>
        {floorsEnabled(pkg) ? (
          <>
            <span className="map-flow-toolbar-divider" aria-hidden />
            <span className="map-flow-toolbar-label">{ui.map.floor}</span>
            {listFloors(pkg).map((floor) => (
              <button
                key={floor.id}
                type="button"
                className={`btn small${resolvedFloorId === floor.id ? " primary" : ""}`}
                onClick={() => setActiveFloorId(floor.id)}
                title={floor.title ?? floor.id}
              >
                {floor.title?.trim() || floor.id}
              </button>
            ))}
          </>
        ) : null}
        <span className="map-flow-toolbar-divider" aria-hidden />
        <span className="map-flow-toolbar-label">{ui.map.edges}</span>
        <button
          type="button"
          className={`btn small${layer === "all" ? " primary" : ""}`}
          onClick={() => setLayer("all")}
        >
          {ui.map.all}
        </button>
        <button
          type="button"
          className={`btn small${layer === "gameplay" ? " primary" : ""}`}
          onClick={() => setLayer("gameplay")}
        >
          {ui.map.gameplay}
        </button>
        <button
          type="button"
          className={`btn small${layer === "passages" ? " primary" : ""}`}
          onClick={() => setLayer("passages")}
        >
          {ui.map.passages}
        </button>
        <span className="map-flow-toolbar-divider" aria-hidden />
        <button
          type="button"
          className="btn small danger"
          disabled={!canDeleteFocused}
          title={
            canDeleteFocused ? ui.map.deleteFocusedTitle : ui.map.deleteFocusedDisabled
          }
          onClick={onDeleteFocused}
        >
          {deleteFocusedLabel}
        </button>
        <span className="map-flow-toolbar-divider" aria-hidden />
        <button type="button" className="btn small" onClick={onFitView}>
          {ui.map.fitView}
        </button>
        <button
          type="button"
          className="btn small"
          disabled={mapExporting}
          title={ui.map.exportImageTitle}
          onClick={() => void onExportMapImage()}
        >
          {ui.map.exportImage}
        </button>
        <button type="button" className="btn small" onClick={onResetLayout}>
          {ui.map.resetLayout}
        </button>
        <span className="map-flow-hint">{toolHint}</span>
      </div>
      {selectedPassageLink && selectedPassageLinkId ? (
        <PassageLinkEditor
          link={selectedPassageLink}
          onChange={(patch) => {
            updatePackage((p) => patchPassageLink(p, selectedPassageLinkId, patch));
          }}
          onDelete={() => {
            updatePackage((p) => removePassageLink(p, selectedPassageLinkId));
            setSelectedPassageLinkId(null);
          }}
          onClose={() => setSelectedPassageLinkId(null)}
        />
      ) : selectedEntityNodeId ? (
        <MapEntityEditor
          nodeId={selectedEntityNodeId}
          pkg={pkg}
          onUpdate={updatePackage}
          onEntityIdChange={(kind, oldId, newId) => {
            remapMapFocusAfterEntityRename(kind, oldId, newId);
            setSelectedEntityNodeId(`${kind}:${newId}`);
          }}
          onOpenSection={() => {
            const section = sectionForMapNode(selectedEntityNodeId);
            if (section) {
              openMapFocus(selectedEntityNodeId, section);
            }
          }}
          onClose={() => setSelectedEntityNodeId(null)}
        />
      ) : null}
      <div
        ref={canvasRef}
        className={`map-flow-canvas${mapTool !== "select" && mapTool !== "connectPassage" ? " map-placement-mode" : ""}${mapTool === "connectPassage" ? " map-connect-mode" : ""}${mapIsEmpty ? " map-flow-empty" : ""}`}
      >
        {mapIsEmpty && floorsEnabled(pkg) ? (
          <p className="map-flow-empty-hint">{ui.map.emptyFloor}</p>
        ) : null}
        <ReactFlow
          key={mapViewKey}
          nodes={nodes}
          edges={edges}
          onlyRenderVisibleElements={largeMap}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          onNodeContextMenu={onNodeContextMenu}
          onEdgeClick={onEdgeClick}
          onEdgeContextMenu={onEdgeContextMenu}
          onPaneClick={onPaneClick}
          onNodeDragStop={onNodeDragStop}
          nodesDraggable={mapTool === "select"}
          nodesConnectable={false}
          edgesFocusable
          elementsSelectable={mapTool === "select" || mapTool === "connectPassage"}
          edgesSelectable={mapTool === "select"}
          nodeOrigin={[0.5, 0.5]}
          nodeTypes={nodeTypes}
          translateExtent={MAP_FLOW_EXTENT}
          nodeExtent={MAP_FLOW_EXTENT}
          minZoom={0.15}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          {floorsEnabled(pkg) ? (
            <FloorPlanBackdrop pkg={pkg} floorId={resolvedFloorId} />
          ) : null}
          <Background gap={16} size={1} color="rgba(90, 60, 30, 0.12)" />
          <Controls showInteractive={false} />
          <MiniMap
            nodeStrokeWidth={2}
            pannable
            zoomable
            className="map-flow-minimap"
          />
        </ReactFlow>
      </div>
      {monsterDialog ? (
        <MapMonsterPlacementDialog
          roomTitle={pkg.rooms.find((r) => r.id === monsterDialog.roomId)?.title ?? monsterDialog.roomId}
          onConfirm={confirmMonster}
          onCancel={() => setMonsterDialog(null)}
        />
      ) : null}
      {contextMenu ? (
        <MapNodeContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          canDelete={
            parseMapNodeId(contextMenu.nodeId)?.kind !== "room" || pkg.rooms.length > 1
          }
          showAddQr={(() => {
            const parsed = parseMapNodeId(contextMenu.nodeId);
            if (!parsed || (parsed.kind !== "room" && parsed.kind !== "object")) {
              return false;
            }
            return !entityHasQrMapping(pkg, parsed.kind, parsed.entityId);
          })()}
          onOpen={() => {
            const section = sectionForMapNode(contextMenu.nodeId);
            if (section) {
              openMapFocus(contextMenu.nodeId, section);
            }
            setContextMenu(null);
          }}
          onAddQr={() => {
            const parsed = parseMapNodeId(contextMenu.nodeId);
            if (parsed && (parsed.kind === "room" || parsed.kind === "object")) {
              updatePackage(
                (p) => createQrMappingForTarget(p, parsed.kind, parsed.entityId)?.pkg ?? p,
              );
            }
            setContextMenu(null);
          }}
          onRemoveFromMap={() => {
            updatePackage((p) => removeEntityFromMapLayout(p, contextMenu.nodeId));
            setContextMenu(null);
          }}
          onDelete={() => {
            const parsed = parseMapNodeId(contextMenu.nodeId);
            if (parsed?.kind === "room" && pkg.rooms.length <= 1) {
              window.alert("Cannot delete the only location.");
              setContextMenu(null);
              return;
            }
            if (
              window.confirm(
                `Delete “${entityIdFromMapNode(contextMenu.nodeId)}” from the adventure package? This cannot be undone.`,
              )
            ) {
              const live = mapPlacementOptions().livePositions;
              updatePackage(
                (p) => deleteMapEntityPreservingLayout(p, contextMenu.nodeId, live) ?? p,
              );
            }
            setContextMenu(null);
          }}
          onClose={() => setContextMenu(null)}
        />
      ) : null}
    </div>
  );
}

export function WorldMapFlow() {
  return (
    <ReactFlowProvider>
      <WorldMapFlowInner />
    </ReactFlowProvider>
  );
}