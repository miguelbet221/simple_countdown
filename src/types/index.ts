export interface Countdown {
  id: string;
  title: string;
  targetDate: string; // ISO string, e.g. "2026-07-31T00:00:00"
  color: string; // hex color for the card theme
  emoji: string; // emoji shown as the icon
  backgroundImageId: string | null; // key into IndexedDB images store
  tags: string[]; // array of tag ids
  repeatsYearly: boolean;
  birthYear: number | null; // set to calculate "Turns X"
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  emoji: string;
}

export type SortOption =
  | "soonest"
  | "furthest"
  | "newest"
  | "oldest"
  | "alphabetical";

export interface AppSettings {
  sortOrder: SortOption;
}

// Used during create/edit — id and createdAt are generated automatically
export type CountdownFormData = Omit<Countdown, "id" | "createdAt">;
