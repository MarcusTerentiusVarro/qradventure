type Props = {
  x: number;
  y: number;
  canDelete: boolean;
  showAddQr: boolean;
  onOpen: () => void;
  onAddQr: () => void;
  onRemoveFromMap: () => void;
  onDelete: () => void;
  onClose: () => void;
};

export function MapNodeContextMenu({
  x,
  y,
  canDelete,
  showAddQr,
  onOpen,
  onAddQr,
  onRemoveFromMap,
  onDelete,
  onClose,
}: Props) {
  return (
    <>
      <div className="map-context-backdrop" role="presentation" onClick={onClose} />
      <div
        className="map-context-menu panel"
        style={{ left: x, top: y }}
        role="menu"
      >
        <button type="button" className="map-context-item" role="menuitem" onClick={onOpen}>
          Open editor
        </button>
        {showAddQr ? (
          <button type="button" className="map-context-item" role="menuitem" onClick={onAddQr}>
            Generate QR mapping
          </button>
        ) : null}
        <button
          type="button"
          className="map-context-item"
          role="menuitem"
          onClick={onRemoveFromMap}
        >
          Remove from map
        </button>
        <button
          type="button"
          className="map-context-item danger"
          role="menuitem"
          disabled={!canDelete}
          onClick={onDelete}
        >
          Delete entity
        </button>
      </div>
    </>
  );
}