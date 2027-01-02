import { Temporal } from "@js-temporal/polyfill";
import type { CalendarItem } from "../../src/normalize";

export type FilterGroup =
  | "Events"
  | "Community Days"
  | "Spotlight Hours"
  | "Raids"
  | "Max Battles"
  | "GO Battle League"
  | "Long-running"
  | "Other";

export const FILTER_GROUPS: FilterGroup[] = [
  "Events",
  "Community Days",
  "Spotlight Hours",
  "Raids",
  "Max Battles",
  "GO Battle League",
  "Long-running",
  "Other",
];

export function itemDurationHours(item: CalendarItem): number {
  if (item.timeKind === "fixed") {
    const start = Temporal.Instant.from(item.start);
    const end = Temporal.Instant.from(item.end);
    return Number(end.since(start).total({ unit: "hours" }));
  }
  const start = Temporal.PlainDateTime.from(item.start);
  const end = Temporal.PlainDateTime.from(item.end);
  return Number(end.since(start).total({ unit: "hours" }));
}

export function isLongRunning(item: CalendarItem): boolean {
  const raid =
    item.type === "raid boss" ||
    item.type === "raid hour" ||
    item.type === "raid day";
  return !raid && itemDurationHours(item) > 168;
}

export function filterGroup(item: CalendarItem): FilterGroup {
  if (isLongRunning(item)) return "Long-running";
  if (
    item.type === "raid boss" ||
    item.type === "raid hour" ||
    item.type === "raid day"
  )
    return "Raids";
  if (item.type === "community day") return "Community Days";
  if (item.type === "spotlight hour") return "Spotlight Hours";
  if (item.type === "max battle") return "Max Battles";
  if (item.type === "battle league") return "GO Battle League";
  if (item.type === "event") return "Events";
  return "Other";
}

export function availableGroups(items: CalendarItem[]): FilterGroup[] {
  return FILTER_GROUPS.filter((group) =>
    items.some((item) => filterGroup(item) === group),
  );
}

export function allGroupsEnabled(groups: FilterGroup[]): Set<FilterGroup> {
  return new Set(groups);
}

export function toggleGroup(
  activeGroups: Set<FilterGroup>,
  group: FilterGroup,
  enabled: boolean,
): Set<FilterGroup> {
  const next = new Set(activeGroups);
  if (enabled) next.add(group);
  else next.delete(group);
  return next;
}

export function filterItems(
  items: CalendarItem[],
  activeGroups: Set<FilterGroup>,
): CalendarItem[] {
  return items.filter((item) => activeGroups.has(filterGroup(item)));
}
