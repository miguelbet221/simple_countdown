import { useRef, useState } from "react";
import type { Countdown, Tag } from "../types";
import { exportToJSON, parseImportFile } from "../lib/importExport";

interface Props {
  countdowns: Countdown[];
  tags: Tag[];
  onImport: (countdowns: Countdown[], tags: Tag[]) => Promise<void>;
  onClose: () => void;
}

export function ImportExportModal({ countdowns, tags, onImport, onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { countdowns: imported, tags: importedTags } = await parseImportFile(file);
      await onImport(imported, importedTags);
      setStatus(`Imported ${imported.length} countdown(s) successfully.`);
    } catch {
      setStatus("Failed to import — make sure it's a valid export file.");
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Import / Export</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <div className="ie-body">
          <p className="ie-desc">
            Export saves all your countdowns and tags as a JSON file you can back
            up or transfer to another device. Import merges countdowns from a
            file — it won't overwrite duplicates.
          </p>

          <button
            className="pill-btn ie-btn"
            onClick={() => exportToJSON(countdowns, tags)}
          >
            ⬇ Export to JSON
          </button>

          <button
            className="pill-btn pill-btn--outline ie-btn"
            onClick={() => fileRef.current?.click()}
          >
            ⬆ Import from JSON
          </button>

          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            style={{ display: "none" }}
            onChange={handleImport}
          />

          {status && <p className="ie-status">{status}</p>}
        </div>
      </div>
    </div>
  );
}
