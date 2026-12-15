import { PlayCardModalShell } from "./PlayCardModalShell";

export type InventoryModalEntry = {
  id: string;
  title: string;
  description: string | null;
  modifiersLabel: string | null;
};

type Props = {
  title: string;
  carriedItemsLabel: string;
  closeLabel: string;
  entries: InventoryModalEntry[];
  onClose: () => void;
};

export function PlayerInventoryModal({
  title,
  carriedItemsLabel,
  closeLabel,
  entries,
  onClose,
}: Props) {
  return (
    <PlayCardModalShell
      title={title}
      titleId="player-inventory-title"
      onClose={onClose}
      closeLabel={closeLabel}
      align="center"
    >
      <h3 className="inventory-sheet-label">{carriedItemsLabel}</h3>
      <div className="inventory-sheet">
        <ul className="inventory-list" aria-label={carriedItemsLabel}>
          {entries.map((item) => (
            <li key={item.id} className="inventory-item">
              <p className="inventory-item-title">{item.title}</p>
              {item.description ? (
                <p className="inventory-item-desc">{item.description}</p>
              ) : null}
              {item.modifiersLabel ? (
                <p className="inventory-item-mods">{item.modifiersLabel}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </PlayCardModalShell>
  );
}