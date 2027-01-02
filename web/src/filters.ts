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

export type RaidTierFilter = "1" | "3" | "5" | "mega";
export type RaidShadowFilter = "normal" | "shadow";
export type RaidKindFilter = "bosses" | "hours" | "days";

export interface RaidSubFilters {
  tiers: RaidTierFilter[];
  shadows: RaidShadowFilter[];
  kinds: RaidKindFilter[];
}

export interface FilterState {
  groups: FilterGroup[];
  raids: RaidSubFilters;
}

export const FILTER_STATE_STORAGE_KEY = "pogo-calendar.filters";

export const RAID_TIER_FILTERS: RaidTierFilter[] = ["1", "3", "5", "mega"];
export const RAID_SHADOW_FILTERS: RaidShadowFilter[] = ["normal", "shadow"];
export const RAID_KIND_FILTERS: RaidKindFilter[] = ["bosses", "hours", "days"];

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

export function allRaidSubFiltersEnabled(): RaidSubFilters {
  return {
    tiers: [...RAID_TIER_FILTERS],
    shadows: [...RAID_SHADOW_FILTERS],
    kinds: [...RAID_KIND_FILTERS],
  };
}

function isRaidTierFilter(value: unknown): value is RaidTierFilter {
  return (
    typeof value === "string" &&
    RAID_TIER_FILTERS.includes(value as RaidTierFilter)
  );
}

function isRaidShadowFilter(value: unknown): value is RaidShadowFilter {
  return (
    typeof value === "string" &&
    RAID_SHADOW_FILTERS.includes(value as RaidShadowFilter)
  );
}

function isRaidKindFilter(value: unknown): value is RaidKindFilter {
  return (
    typeof value === "string" &&
    RAID_KIND_FILTERS.includes(value as RaidKindFilter)
  );
}

function parseUniqueFilters<T>(
  value: unknown,
  isValid: (entry: unknown) => entry is T,
): T[] | null {
  if (!Array.isArray(value)) return null;
  const valid = value.filter(isValid);
  return valid.length === value.length ? [...new Set(valid)] : null;
}

export function defaultFilterState(groups: FilterGroup[]): FilterState {
  return { groups: [...groups], raids: allRaidSubFiltersEnabled() };
}

export function loadFilterState(
  storage: Pick<Storage, "getItem"> | null,
  available: FilterGroup[],
): FilterState {
  const fallback = defaultFilterState(available);
  try {
    const stored = storage?.getItem(FILTER_STATE_STORAGE_KEY);
    if (!stored) return fallback;
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return fallback;
    const candidate = parsed as {
      groups?: unknown;
      raids?: {
        tiers?: unknown;
        shadows?: unknown;
        kinds?: unknown;
      };
    };
    const groups = parseUniqueFilters(
      candidate.groups,
      (value): value is FilterGroup =>
        typeof value === "string" && available.includes(value as FilterGroup),
    );
    const tiers = parseUniqueFilters(candidate.raids?.tiers, isRaidTierFilter);
    const shadows = parseUniqueFilters(
      candidate.raids?.shadows,
      isRaidShadowFilter,
    );
    const kinds = parseUniqueFilters(candidate.raids?.kinds, isRaidKindFilter);
    if (!groups || !tiers || !shadows || !kinds) return fallback;
    return {
      groups,
      raids: { tiers, shadows, kinds },
    };
  } catch {
    return fallback;
  }
}

export function saveFilterState(
  storage: Pick<Storage, "setItem"> | null,
  state: FilterState,
): void {
  try {
    storage?.setItem(FILTER_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Filtering remains usable when localStorage is unavailable or unreadable.
  }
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
  raidFilters: RaidSubFilters = allRaidSubFiltersEnabled(),
): CalendarItem[] {
  return items.filter((item) => {
    if (!activeGroups.has(filterGroup(item))) return false;
    if (filterGroup(item) !== "Raids") return true;

    const kind =
      item.type === "raid boss"
        ? "bosses"
        : item.type === "raid hour"
          ? "hours"
          : item.type === "raid day"
            ? "days"
            : null;
    if (!kind || !raidFilters.kinds.includes(kind)) return false;

    if (item.type === "raid boss") {
      const tiers = item.raid?.tiers ?? [];
      if (
        tiers.length > 0 &&
        !tiers.some((tier) =>
          raidFilters.tiers.includes(
            tier === "mega" ? "mega" : (String(tier) as RaidTierFilter),
          ),
        )
      ) {
        return false;
      }
      const shadow = item.raid?.shadow ? "shadow" : "normal";
      if (!raidFilters.shadows.includes(shadow)) return false;
    }

    return true;
  });
}
