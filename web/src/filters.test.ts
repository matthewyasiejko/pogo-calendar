import { describe, expect, it } from "vitest";
import type { CalendarItem, ItemType } from "../../src/normalize";
import {
  allGroupsEnabled,
  availableGroups,
  filterGroup,
  filterItems,
  isLongRunning,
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
});
