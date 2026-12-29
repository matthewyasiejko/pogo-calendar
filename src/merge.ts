import type { CalendarItem } from "./normalize";

function normalizeTitle(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function overlaps(left: CalendarItem, right: CalendarItem): boolean {
  return (
    left.timeKind === right.timeKind &&
    left.start <= right.end &&
    right.start <= left.end
  );
}

export function mergeItems(groups: CalendarItem[][]): CalendarItem[] {
  const merged: CalendarItem[] = [];

  for (const group of groups) {
    for (const item of group) {
      const duplicate = merged.find(
        (candidate) =>
          normalizeTitle(candidate.title) === normalizeTitle(item.title) &&
          overlaps(candidate, item),
      );

      if (!duplicate) {
        merged.push({ ...item, sources: [...item.sources] });
        continue;
      }

      const sources = new Map(
        duplicate.sources.map((source) => [source.url, source]),
      );
      for (const source of item.sources) sources.set(source.url, source);
      duplicate.sources = [...sources.values()];
    }
  }

  return merged.sort((left, right) => left.start.localeCompare(right.start));
}
