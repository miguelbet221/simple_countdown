import { useState, useEffect, useCallback } from "react";
import type { Countdown, Tag, AppSettings, SortOption } from "../types";
import {
  getCountdowns,
  saveCountdown,
  deleteCountdown as dbDeleteCountdown,
  getTags,
  saveTag,
  deleteTag as dbDeleteTag,
  getSettings,
  saveSettings,
  deleteImage,
} from "../lib/db";
import { daysUntil } from "../lib/countdown";

function sortCountdowns(list: Countdown[], order: SortOption): Countdown[] {
  return [...list].sort((a, b) => {
    switch (order) {
      case "soonest":
        return daysUntil(a) - daysUntil(b);
      case "furthest":
        return daysUntil(b) - daysUntil(a);
      case "newest":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case "oldest":
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case "alphabetical":
        return a.title.localeCompare(b.title);
    }
  });
}

export function useCountdowns() {
  const [countdowns, setCountdowns] = useState<Countdown[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [settings, setSettings] = useState<AppSettings>({ sortOrder: "soonest" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getCountdowns(), getTags(), getSettings()]).then(
      ([c, t, s]) => {
        setCountdowns(c);
        setTags(t);
        setSettings(s);
        setLoading(false);
      }
    );
  }, []);

  const sortedCountdowns = sortCountdowns(countdowns, settings.sortOrder);

  const addCountdown = useCallback(async (countdown: Countdown) => {
    await saveCountdown(countdown);
    setCountdowns((prev) => [...prev, countdown]);
  }, []);

  const updateCountdown = useCallback(async (countdown: Countdown) => {
    await saveCountdown(countdown);
    setCountdowns((prev) =>
      prev.map((c) => (c.id === countdown.id ? countdown : c))
    );
  }, []);

  const removeCountdown = useCallback(async (id: string, imageId: string | null) => {
    await dbDeleteCountdown(id);
    if (imageId) await deleteImage(imageId);
    setCountdowns((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addTag = useCallback(async (tag: Tag) => {
    await saveTag(tag);
    setTags((prev) => [...prev, tag]);
  }, []);

  const updateTag = useCallback(async (tag: Tag) => {
    await saveTag(tag);
    setTags((prev) => prev.map((t) => (t.id === tag.id ? tag : t)));
  }, []);

  const removeTag = useCallback(async (id: string) => {
    await dbDeleteTag(id);
    setTags((prev) => prev.filter((t) => t.id !== id));
    // Strip the tag from all countdowns
    const updated = countdowns
      .filter((c) => c.tags.includes(id))
      .map((c) => ({ ...c, tags: c.tags.filter((tid) => tid !== id) }));
    for (const c of updated) await saveCountdown(c);
    setCountdowns((prev) =>
      prev.map((c) => {
        const u = updated.find((u) => u.id === c.id);
        return u ?? c;
      })
    );
  }, [countdowns]);

  const updateSortOrder = useCallback(async (order: SortOption) => {
    const next = { ...settings, sortOrder: order };
    await saveSettings(next);
    setSettings(next);
  }, [settings]);

  const replaceAll = useCallback(
    async (newCountdowns: Countdown[], newTags: Tag[]) => {
      for (const c of newCountdowns) await saveCountdown(c);
      for (const t of newTags) await saveTag(t);
      setCountdowns((prev) => {
        const existingIds = new Set(prev.map((c) => c.id));
        const additions = newCountdowns.filter((c) => !existingIds.has(c.id));
        return [...prev, ...additions];
      });
      setTags((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const additions = newTags.filter((t) => !existingIds.has(t.id));
        return [...prev, ...additions];
      });
    },
    []
  );

  return {
    countdowns: sortedCountdowns,
    tags,
    settings,
    loading,
    addCountdown,
    updateCountdown,
    removeCountdown,
    addTag,
    updateTag,
    removeTag,
    updateSortOrder,
    replaceAll,
  };
}
