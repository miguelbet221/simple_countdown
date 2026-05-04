import { useState } from "react";
import type { CountdownFormData } from "./types";
import { useCountdowns } from "./hooks/useCountdowns";
import { saveImage, deleteImage } from "./lib/db";
import { ListView } from "./views/ListView";
import { DetailView } from "./views/DetailView";
import { FormView } from "./views/FormView";

type View =
  | { type: "list" }
  | { type: "detail"; id: string }
  | { type: "form"; editId?: string };

function newId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export default function App() {
  const {
    countdowns,
    tags,
    settings,
    loading,
    addCountdown,
    updateCountdown,
    removeCountdown,
    addTag,
    removeTag,
    updateSortOrder,
  } = useCountdowns();

  const [view, setView] = useState<View>({ type: "list" });

  if (loading) {
    return (
      <div className="loading-screen">
        <span>Loading…</span>
      </div>
    );
  }

  async function handleSave(data: CountdownFormData, imageFile: File | null): Promise<void> {
    if (view.type !== "form") return;

    let backgroundImageId = data.backgroundImageId;

    if (imageFile) {
      const imgId = newId();
      await saveImage(imgId, imageFile);
      backgroundImageId = imgId;
    }

    const finalData = { ...data, backgroundImageId };

    if (view.editId) {
      const existing = countdowns.find((c) => c.id === view.editId);
      if (!existing) return;
      if (imageFile && existing.backgroundImageId && existing.backgroundImageId !== backgroundImageId) {
        await deleteImage(existing.backgroundImageId);
      }
      await updateCountdown({ ...existing, ...finalData });
    } else {
      await addCountdown({
        ...finalData,
        id: newId(),
        createdAt: new Date().toISOString(),
      });
    }

    setView({ type: "list" });
  }

  async function handleDelete(id: string) {
    const countdown = countdowns.find((c) => c.id === id);
    if (!countdown) return;
    await removeCountdown(id, countdown.backgroundImageId);
    setView({ type: "list" });
  }

  if (view.type === "list") {
    return (
      <ListView
        countdowns={countdowns}
        tags={tags}
        sortOrder={settings.sortOrder}
        onSelectCountdown={(id) => setView({ type: "detail", id })}
        onNewCountdown={() => setView({ type: "form" })}
        onAddTag={addTag}
        onDeleteTag={removeTag}
        onSortChange={updateSortOrder}
      />
    );
  }

  if (view.type === "detail") {
    const countdown = countdowns.find((c) => c.id === view.id);
    if (!countdown) {
      setView({ type: "list" });
      return null;
    }
    return (
      <DetailView
        countdown={countdown}
        tags={tags}
        onBack={() => setView({ type: "list" })}
        onEdit={() => setView({ type: "form", editId: countdown.id })}
        onDelete={() => handleDelete(countdown.id)}
      />
    );
  }

  if (view.type === "form") {
    const editing = view.editId
      ? countdowns.find((c) => c.id === view.editId)
      : undefined;
    return (
      <FormView
        initial={editing}
        tags={tags}
        onAddTag={addTag}
        onSave={handleSave}
        onCancel={() =>
          setView(
            view.editId ? { type: "detail", id: view.editId } : { type: "list" }
          )
        }
      />
    );
  }

  return null;
}
