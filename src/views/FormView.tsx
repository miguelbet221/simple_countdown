import { useState, useRef } from "react";
import type { Countdown, Tag, CountdownFormData } from "../types";
import { deleteImage } from "../lib/db";

const PRESET_COLORS = [
  "#7B52AB", "#2E6A8E", "#D94F3D", "#2E8B57", "#E07B39",
  "#4A90D9", "#C0567A", "#5A7A5A", "#8B6914", "#3A3A5C",
];

const PRESET_EMOJIS = [
  "📅", "🎂", "✈️", "🎉", "⭐", "🏖️", "🎓", "💍", "🏠", "🎄",
  "🎃", "🌟", "🚀", "🏆", "❤️", "🌸", "⚽", "🎵", "🍕", "🎮",
];

interface Props {
  initial?: Countdown;
  tags: Tag[];
  onAddTag: (tag: Tag) => void;
  onSave: (data: CountdownFormData, imageFile: File | null) => Promise<void>;
  onCancel: () => void;
}

function toLocalDatetimeValue(isoString: string): string {
  const d = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalDatetimeValue(value: string): string {
  // Append seconds so Safari parses correctly
  const d = new Date(value.length === 16 ? value + ":00" : value);
  if (isNaN(d.getTime())) throw new Error("Invalid date — please pick a date and time.");
  return d.toISOString();
}

function newTagId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function FormView({ initial, tags, onAddTag, onSave, onCancel }: Props) {
  const isEditing = !!initial;

  const [title, setTitle] = useState(initial?.title ?? "");
  const [targetDate, setTargetDate] = useState(
    initial ? toLocalDatetimeValue(initial.targetDate) : ""
  );
  const [color, setColor] = useState(initial?.color ?? PRESET_COLORS[0]);
  const [emoji, setEmoji] = useState(initial?.emoji ?? "📅");
  const [selectedTags, setSelectedTags] = useState<string[]>(initial?.tags ?? []);
  const [repeatsYearly, setRepeatsYearly] = useState(initial?.repeatsYearly ?? false);
  const [birthYear, setBirthYear] = useState<string>(
    initial?.birthYear != null ? String(initial.birthYear) : ""
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newTagEmoji, setNewTagEmoji] = useState("🏷️");
  const [newTagName, setNewTagName] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setRemoveExistingImage(false);
    setImagePreview(URL.createObjectURL(file));
  }

  function toggleTag(id: string) {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  function handleAddTag(e: React.MouseEvent | React.KeyboardEvent) {
    e.preventDefault();
    if (!newTagName.trim()) return;
    const tag: Tag = {
      id: newTagId(),
      name: newTagName.trim(),
      emoji: newTagEmoji || "🏷️",
    };
    onAddTag(tag);
    setSelectedTags((prev) => [...prev, tag.id]);
    setNewTagName("");
    setNewTagEmoji("🏷️");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError("Please enter a title."); return; }
    if (!targetDate) { setError("Please pick a date and time."); return; }

    setSaving(true);
    setError(null);

    try {
      let backgroundImageId = initial?.backgroundImageId ?? null;

      if (removeExistingImage && backgroundImageId) {
        await deleteImage(backgroundImageId);
        backgroundImageId = null;
      }

      const data: CountdownFormData = {
        title: title.trim(),
        targetDate: fromLocalDatetimeValue(targetDate),
        color,
        emoji,
        backgroundImageId,
        tags: selectedTags,
        repeatsYearly,
        birthYear: repeatsYearly && birthYear ? parseInt(birthYear, 10) : null,
      };

      await onSave(data, imageFile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className="form-view">
      <div className="form-header">
        <button type="button" className="icon-btn" onClick={onCancel}>✕</button>
        <h2>{isEditing ? "Edit Countdown" : "New Countdown"}</h2>
        <div />
      </div>

      <form className="form-body" onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}

        {/* Icon */}
        <label className="form-label">Icon</label>
        <div className="emoji-grid">
          {PRESET_EMOJIS.map((e) => (
            <button
              type="button"
              key={e}
              className={`emoji-btn${emoji === e ? " emoji-btn--selected" : ""}`}
              onClick={() => setEmoji(e)}
            >
              {e}
            </button>
          ))}
          <input
            type="text"
            className="emoji-custom"
            placeholder="✏️"
            value={PRESET_EMOJIS.includes(emoji) ? "" : emoji}
            onChange={(e) => setEmoji(e.target.value || "📅")}
          />
        </div>

        {/* Title */}
        <label className="form-label" htmlFor="title">Title</label>
        <input
          id="title"
          className="form-input"
          type="text"
          placeholder="e.g. Disneyland Trip"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        {/* Date */}
        <label className="form-label" htmlFor="date">Date & Time</label>
        <input
          id="date"
          className="form-input"
          type="datetime-local"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
        />

        {/* Color */}
        <label className="form-label">Color Theme</label>
        <div className="color-grid">
          {PRESET_COLORS.map((c) => (
            <button
              type="button"
              key={c}
              className={`color-swatch${color === c ? " color-swatch--selected" : ""}`}
              style={{ backgroundColor: c }}
              onClick={() => setColor(c)}
            />
          ))}
          <input
            type="color"
            className="color-custom"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            title="Custom color"
          />
        </div>

        {/* Background Image */}
        <label className="form-label">Background Image (optional)</label>
        <div className="image-picker">
          {(imagePreview || (initial?.backgroundImageId && !removeExistingImage)) && (
            <div className="image-preview-wrap">
              {imagePreview ? (
                <img src={imagePreview} alt="preview" className="image-preview" />
              ) : (
                <span className="image-preview-placeholder">Existing image</span>
              )}
              <button
                type="button"
                className="image-remove-btn"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview(null);
                  setRemoveExistingImage(true);
                  if (fileRef.current) fileRef.current.value = "";
                }}
              >
                Remove
              </button>
            </div>
          )}
          <button
            type="button"
            className="pill-btn pill-btn--outline"
            onClick={() => fileRef.current?.click()}
          >
            {imagePreview || (initial?.backgroundImageId && !removeExistingImage)
              ? "Change image"
              : "Choose image"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleImageChange}
          />
        </div>

        {/* Tags */}
        <label className="form-label">Tags</label>
        {tags.length > 0 && (
          <div className="tag-selector">
            {tags.map((t) => (
              <button
                type="button"
                key={t.id}
                className={`tag-chip tag-chip--toggle${selectedTags.includes(t.id) ? " tag-chip--active" : ""}`}
                onClick={() => toggleTag(t.id)}
              >
                {t.emoji} {t.name}
              </button>
            ))}
          </div>
        )}

        {/* Inline new tag creation */}
        <div className="inline-tag-form">
          <input
            type="text"
            className="emoji-custom"
            value={newTagEmoji}
            onChange={(e) => setNewTagEmoji(e.target.value || "🏷️")}
            title="Tap to pick an emoji"
          />
          <input
            type="text"
            className="form-input inline-tag-name"
            placeholder="New tag name…"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleAddTag(e); }}
          />
          <button
            type="button"
            className="pill-btn"
            onClick={handleAddTag}
            disabled={!newTagName.trim()}
          >
            Add
          </button>
        </div>

        {/* Repeats yearly */}
        <div className="form-toggle-row">
          <label htmlFor="repeats">Repeats yearly</label>
          <input
            id="repeats"
            type="checkbox"
            className="form-toggle"
            checked={repeatsYearly}
            onChange={(e) => setRepeatsYearly(e.target.checked)}
          />
        </div>

        {repeatsYearly && (
          <>
            <label className="form-label" htmlFor="birthYear">
              Birth year (optional, for "Turns X")
            </label>
            <input
              id="birthYear"
              className="form-input"
              type="number"
              placeholder={String(new Date().getFullYear() - 1)}
              min={1900}
              max={new Date().getFullYear()}
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
            />
          </>
        )}

        <button className="submit-btn" type="submit" disabled={saving}>
          {saving ? "Saving…" : isEditing ? "Save Changes" : "Create Countdown"}
        </button>
      </form>
    </div>
  );
}
