import { useState } from "react";
import type { Countdown, Tag } from "../types";
import type { SortOption } from "../types";
import { CountdownCard } from "../components/CountdownCard";
import { TagsModal } from "./TagsModal";
import { SortModal } from "./SortModal";
import { ImportExportModal } from "./ImportExportModal";

interface Props {
  countdowns: Countdown[];
  tags: Tag[];
  sortOrder: SortOption;
  onSelectCountdown: (id: string) => void;
  onNewCountdown: () => void;
  onAddTag: (tag: Tag) => void;
  onDeleteTag: (id: string) => void;
  onSortChange: (opt: SortOption) => void;
  onImport: (countdowns: Countdown[], tags: Tag[]) => Promise<void>;
}

export function ListView({
  countdowns,
  tags,
  sortOrder,
  onSelectCountdown,
  onNewCountdown,
  onAddTag,
  onDeleteTag,
  onSortChange,
  onImport,
}: Props) {
  const [activeTag, setActiveTag] = useState<string | "all">("all");
  const [showTagsModal, setShowTagsModal] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);
  const [showIEModal, setShowIEModal] = useState(false);

  const filtered =
    activeTag === "all"
      ? countdowns
      : countdowns.filter((c) => c.tags.includes(activeTag));

  return (
    <div className="list-view">
      <div className="list-topbar">
        <button className="pill-btn" onClick={() => setShowSortModal(true)}>
          Sort
        </button>
        <button className="pill-btn" onClick={() => setShowIEModal(true)}>
          Import / Export
        </button>
      </div>

      <h1 className="list-title">Countdowns</h1>

      <div className="tag-filter-row">
        <button
          className={`tag-filter-btn${activeTag === "all" ? " tag-filter-btn--active" : ""}`}
          onClick={() => setActiveTag("all")}
        >
          🏷️ All
        </button>
        {tags.map((t) => (
          <button
            key={t.id}
            className={`tag-filter-btn${activeTag === t.id ? " tag-filter-btn--active" : ""}`}
            onClick={() => setActiveTag(t.id)}
          >
            {t.emoji} {t.name}
          </button>
        ))}
        <button
          className="tag-filter-btn tag-filter-btn--manage"
          onClick={() => setShowTagsModal(true)}
        >
          ≡ Manage Tags
        </button>
      </div>

      <div className="card-list">
        {filtered.length === 0 && (
          <p className="empty-state">
            No countdowns yet.{" "}
            <button className="link-btn" onClick={onNewCountdown}>
              Create one!
            </button>
          </p>
        )}
        {filtered.map((c) => (
          <CountdownCard
            key={c.id}
            countdown={c}
            tags={tags}
            onClick={() => onSelectCountdown(c.id)}
          />
        ))}
      </div>

      <button className="new-btn" onClick={onNewCountdown}>
        + New Countdown
      </button>

      {showTagsModal && (
        <TagsModal
          tags={tags}
          onAdd={onAddTag}
          onDelete={onDeleteTag}
          onClose={() => setShowTagsModal(false)}
        />
      )}
      {showSortModal && (
        <SortModal
          current={sortOrder}
          onChange={onSortChange}
          onClose={() => setShowSortModal(false)}
        />
      )}
      {showIEModal && (
        <ImportExportModal
          countdowns={countdowns}
          tags={tags}
          onImport={onImport}
          onClose={() => setShowIEModal(false)}
        />
      )}
    </div>
  );
}
