import type { SortOption } from "../types";

const OPTIONS: { value: SortOption; label: string }[] = [
  { value: "soonest", label: "Soonest first" },
  { value: "furthest", label: "Furthest first" },
  { value: "newest", label: "Recently added" },
  { value: "oldest", label: "Oldest added" },
  { value: "alphabetical", label: "A → Z" },
];

interface Props {
  current: SortOption;
  onChange: (opt: SortOption) => void;
  onClose: () => void;
}

export function SortModal({ current, onChange, onClose }: Props) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Sort</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <ul className="sort-list">
          {OPTIONS.map((o) => (
            <li key={o.value}>
              <button
                className={`sort-option${current === o.value ? " sort-option--active" : ""}`}
                onClick={() => { onChange(o.value); onClose(); }}
              >
                {o.label}
                {current === o.value && <span className="sort-check">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
