import { useStudioUi } from "../studioLocale";

interface EntityListProps {
  title: string;
  items: { id: string; title: string }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
}

export function EntityList({
  title,
  items,
  selectedId,
  onSelect,
  onAdd,
}: EntityListProps) {
  const ui = useStudioUi();

  return (
    <div className="panel list-panel">
      <div className="list-panel-head">
        <h2>{title}</h2>
        <button type="button" className="btn small" onClick={onAdd}>
          {ui.common.add}
        </button>
      </div>
      <ul className="entity-list">
        {items.length === 0 ? (
          <li className="entity-list-empty">{ui.common.noneYet}</li>
        ) : (
          items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`entity-list-btn${item.id === selectedId ? " active" : ""}`}
                onClick={() => onSelect(item.id)}
              >
                <span className="entity-list-title">{item.title}</span>
                <span className="entity-list-id">{item.id}</span>
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}