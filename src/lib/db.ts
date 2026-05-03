import type { Countdown, Tag, AppSettings } from "../types";

const DB_NAME = "simple_countdown";
const DB_VERSION = 1;

type StoreName = "countdowns" | "tags" | "images" | "settings";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains("countdowns")) {
        db.createObjectStore("countdowns", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("tags")) {
        db.createObjectStore("tags", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("images")) {
        // images stored as Blobs, keyed by a string id
        db.createObjectStore("images");
      }
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings");
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(
  storeName: StoreName,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, mode);
        const store = transaction.objectStore(storeName);
        const req = fn(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      })
  );
}

// ── Countdowns ────────────────────────────────────────────────────────────────

export async function getCountdowns(): Promise<Countdown[]> {
  return tx<Countdown[]>("countdowns", "readonly", (s) => s.getAll());
}

export async function saveCountdown(countdown: Countdown): Promise<void> {
  await tx("countdowns", "readwrite", (s) => s.put(countdown));
}

export async function deleteCountdown(id: string): Promise<void> {
  await tx("countdowns", "readwrite", (s) => s.delete(id));
}

// ── Tags ──────────────────────────────────────────────────────────────────────

export async function getTags(): Promise<Tag[]> {
  return tx<Tag[]>("tags", "readonly", (s) => s.getAll());
}

export async function saveTag(tag: Tag): Promise<void> {
  await tx("tags", "readwrite", (s) => s.put(tag));
}

export async function deleteTag(id: string): Promise<void> {
  await tx("tags", "readwrite", (s) => s.delete(id));
}

// ── Images ────────────────────────────────────────────────────────────────────

export async function saveImage(id: string, blob: Blob): Promise<void> {
  await tx("images", "readwrite", (s) => s.put(blob, id));
}

export async function getImage(id: string): Promise<Blob | undefined> {
  return tx<Blob | undefined>("images", "readonly", (s) => s.get(id));
}

export async function deleteImage(id: string): Promise<void> {
  await tx("images", "readwrite", (s) => s.delete(id));
}

// ── Settings ──────────────────────────────────────────────────────────────────

export async function getSettings(): Promise<AppSettings> {
  const val = await tx<AppSettings | undefined>("settings", "readonly", (s) =>
    s.get("main")
  );
  return val ?? { sortOrder: "soonest" };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await tx("settings", "readwrite", (s) => s.put(settings, "main"));
}
