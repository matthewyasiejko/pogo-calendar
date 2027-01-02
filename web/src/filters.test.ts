import { describe, expect, it } from "vitest";
import type { CalendarItem, ItemType } from "../../src/normalize";
import {
  allGroupsEnabled,
  allRaidSubFiltersEnabled,
  availableGroups,
  defaultFilterState,
  filterGroup,
  filterItems,
  isLongRunning,
  loadFilterState,
  toggleGroup,
} from "./filters";

function item(type: ItemType, start: string, end: string): CalendarItem {
  return {
    id: type,
    title: type,
    type,
    timeKind: "local",
    start,
    end,
    sources: [],
  };
}

function raidItem(
  id: string,
  type: ItemType,
  raid?: CalendarItem["raid"],
): CalendarItem {
  return {
    ...item(type, "2026-03-10T10:00:00", "2026-03-10T11:00:00"),
    id,
    title: id,
    raid,
  };
}

const items = [
  item("event", "2026-03-10T10:00:00", "2026-03-10T11:00:00"),
  item("raid boss", "2026-03-10T10:00:00", "2026-03-10T11:00:00"),
  item("go pass", "2026-03-10T10:00:00", "2026-03-18T10:00:00"),
];

describe("filters", () => {
  it("derives FR-11 filter groups", () => {
    expect(availableGroups(items)).toEqual(["Events", "Raids", "Long-running"]);
    expect(filterGroup(items[2])).toBe("Long-running");
  });

  it("keeps all items when all groups are on", () => {
    expect(
      filterItems(items, allGroupsEnabled(availableGroups(items))),
    ).toEqual(items);
  });

  it("hides one group", () => {
    const active = toggleGroup(
      allGroupsEnabled(availableGroups(items)),
      "Raids",
      false,
    );
    expect(filterItems(items, active)).toEqual([items[0], items[2]]);
  });

  it("shows no items when none are on", () => {
    const active = new Set(availableGroups(items));
    for (const group of active) active.delete(group);
    expect(filterItems(items, active)).toEqual([]);
  });

  it("uses a strict 168-hour boundary", () => {
    expect(
      isLongRunning(
        item("event", "2026-03-10T10:00:00", "2026-03-17T10:00:00"),
      ),
    ).toBe(false);
    expect(
      isLongRunning(
        item("event", "2026-03-10T10:00:00", "2026-03-17T10:00:01"),
      ),
    ).toBe(true);
  });

  it("never classifies raids as long-running", () => {
    expect(
      isLongRunning(
        item("raid boss", "2026-03-10T10:00:00", "2026-03-18T10:00:00"),
      ),
    ).toBe(false);
  });

  it("applies raid tier, shadow, and kind filters together", () => {
    const raids = [
      raidItem("shadow-five", "raid boss", {
        tiers: [5],
        shadow: true,
        bosses: ["Shadow Boss"],
      }),
      raidItem("normal-five", "raid boss", {
        tiers: [5],
        shadow: false,
        bosses: ["Normal Boss"],
      }),
      raidItem("raid-hour", "raid hour"),
      raidItem("raid-day", "raid day"),
    ];
    const filters = allRaidSubFiltersEnabled();
    filters.tiers = ["5"];
    filters.shadows = ["shadow"];
    filters.kinds = ["bosses"];

    expect(filterItems(raids, new Set(["Raids"]), filters)).toEqual([raids[0]]);
  });

  it("keeps raid items with unknown tiers", () => {
    const unknown = raidItem("unknown", "raid boss", {
      tiers: [],
      shadow: false,
      bosses: ["Unknown Tier"],
    });
    const filters = allRaidSubFiltersEnabled();
    filters.tiers = ["1"];

    expect(filterItems([unknown], new Set(["Raids"]), filters)).toEqual([
      unknown,
    ]);
  });

  it("falls back safely for missing and bad stored filter values", () => {
    const available = ["Raids", "Events"] as const;
    const fallback = defaultFilterState([...available]);
    const missing = loadFilterState(null, [...available]);
    const unreadable = loadFilterState(
      {
        getItem: () => "{not json",
      },
      [...available],
    );
    const invalid = loadFilterState(
      {
        getItem: () =>
          JSON.stringify({
            groups: ["Raids", "Unknown"],
            raids: { tiers: ["1"], shadows: ["shadow"], kinds: ["bosses"] },
          }),
      },
      [...available],
    );

    expect(missing).toEqual(fallback);
    expect(unreadable).toEqual(fallback);
    expect(invalid).toEqual(fallback);
  });
});
