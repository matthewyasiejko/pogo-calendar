import { Temporal } from "@js-temporal/polyfill";
import type { CalendarItem } from "../../src/normalize";
import { filterGroup } from "./filters";

export const EASTERN = "America/New_York";
export const DAY_ITEM_PREVIEW_LIMIT = 3;

export function sortDayItems(
  items: CalendarItem[],
  savedIds: Set<string> = new Set(),
): CalendarItem[] {
  return [...items].sort((left, right) => {
    const savedDifference =
      Number(savedIds.has(right.id)) - Number(savedIds.has(left.id));
    if (savedDifference !== 0) return savedDifference;
    return (
      Number(filterGroup(left) === "Long-running") -
      Number(filterGroup(right) === "Long-running")
    );
  });
}

export function previewDayItems<T>(items: T[]): {
  visibleItems: T[];
  remainingCount: number;
} {
  return {
    visibleItems: items.slice(0, DAY_ITEM_PREVIEW_LIMIT),
    remainingCount: Math.max(0, items.length - DAY_ITEM_PREVIEW_LIMIT),
  };
}

export function easternToday(
  now: Temporal.ZonedDateTime = Temporal.Now.zonedDateTimeISO(EASTERN),
): Temporal.PlainDate {
  return now.toPlainDate();
}

function plainDateTime(value: string): Temporal.PlainDateTime {
  return Temporal.PlainDateTime.from(
    value.replace(/(?:Z|[+-]\d\d:\d\d)$/u, ""),
  );
}

export function itemDate(
  item: CalendarItem,
  value: string,
): Temporal.PlainDate {
  if (item.timeKind === "local") return plainDateTime(value).toPlainDate();
  return Temporal.Instant.from(value).toZonedDateTimeISO(EASTERN).toPlainDate();
}

export function expandItemToDays(item: CalendarItem): string[] {
  let start = itemDate(item, item.start);
  const end = itemDate(item, item.end);

  if (Temporal.PlainDate.compare(start, end) > 0) return [];

  const days: string[] = [];
  while (Temporal.PlainDate.compare(start, end) <= 0) {
    days.push(start.toString());
    start = start.add({ days: 1 });
  }
  return days;
}
