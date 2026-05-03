import { useState } from "react";
import type { Tag } from "../types";

interface Props {
  tags: Tag[];
  onAdd: (tag: Tag) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

function newId() {
  return crypto.randomUUID();
}

export function TagsModal({ tags, onAdd, onDelete, onClose }: Props) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🏷️");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ id: newId(), name: name.trim(), emoji });
    setName("");
    setEmoji("🏷️");
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Manage Tags</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <form className="modal-add-row" onSubmit={handleAdd}>
          <input
            type="text"
            className="emoji-custom"
            maxLength={2}
            value={emoji}
            onChange={(e) => setEmoji(e.target.value || "🏷️")}
            style={{ width: 40 }}
          />
          <input
            className="form-input"
            type="text"
            placeholder="Tag name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="pill-btn" type="submit">Add</button>
        </form>

        <ul className="tag-list">
          {tags.map((t) => (
            <li key={t.id} className="tag-list-item">
              <span>{t.emoji} {t.name}</span>
              <button
                className="icon-btn icon-btn--danger"
                onClick={() => {
                  if (confirm(`Delete tag "${t.name}"? It will be removed from all countdowns.`))
                    onDelete(t.id);
                }}
              >
                ✕
              </button>
            </li>
          ))}
          {tags.length === 0 && <li className="tag-list-empty">No tags yet.</li>}
        </ul>
      </div>
    </div>
  );
}
