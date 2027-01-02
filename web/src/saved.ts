import type { CalendarItem } from "../../src/normalize";

export const SAVED_ITEMS_STORAGE_KEY = "pogo-calendar.saved";

function parseSavedIds(value: string): Set<string> {
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) return new Set();

  const ids = parsed.filter(
    (entry): entry is string => typeof entry === "string" && entry.length > 0,
  );
  return new Set(ids);
}

export function loadSavedIds(
  storage: Pick<Storage, "getItem"> | null,
): Set<string> {
  try {
    const stored = storage?.getItem(SAVED_ITEMS_STORAGE_KEY);
    return stored ? parseSavedIds(stored) : new Set();
  } catch {
    return new Set();
  }
}

export function saveSavedIds(
  storage: Pick<Storage, "setItem"> | null,
  ids: Set<string>,
): void {
  try {
    storage?.setItem(SAVED_ITEMS_STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // Saving remains usable in memory when localStorage is unavailable.
  }
}

export function toggleSavedIds(
  savedIds: Set<string>,
  itemIds: Iterable<string>,
): Set<string> {
  const ids = [...itemIds];
  const allSaved = ids.length > 0 && ids.every((id) => savedIds.has(id));
  const next = new Set(savedIds);
  for (const id of ids) {
    if (allSaved) next.delete(id);
    else next.add(id);
  }
  return next;
}

export function savedOnlyItems(
  items: CalendarItem[],
  savedIds: Set<string>,
): CalendarItem[] {
  return items.filter((item) => savedIds.has(item.id));
}
