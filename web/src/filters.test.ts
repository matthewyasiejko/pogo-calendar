import { describe, expect, it } from "vitest";
import type { CalendarItem, ItemType } from "../../src/normalize";
import {
  allTypesEnabled,
  availableTypes,
  filterItems,
  toggleType,
} from "./filters";

function item(type: ItemType): CalendarItem {
  return {
    id: type,
    title: type,
    type,
    timeKind: "local",
    start: "2026-03-10T10:00:00",
    end: "2026-03-10T11:00:00",
    sources: [],
  };
}

const items = [item("event"), item("raid boss"), item("other")];
const types = availableTypes(items);

describe("filters", () => {
  it("keeps all items when all types are on", () => {
    expect(filterItems(items, allTypesEnabled(types))).toEqual(items);
  });

  it("hides one type", () => {
    const active = toggleType(allTypesEnabled(types), "raid boss", false);
    expect(filterItems(items, active).map((entry) => entry.type)).toEqual([
      "event",
      "other",
    ]);
  });

  it("shows only one type", () => {
    let active = allTypesEnabled(types);
    for (const type of types)
      active = toggleType(active, type, type === "other");
    expect(filterItems(items, active).map((entry) => entry.type)).toEqual([
      "other",
    ]);
  });

  it("shows no items when none are on", () => {
    let active = allTypesEnabled(types);
    for (const type of types) active = toggleType(active, type, false);
    expect(filterItems(items, active)).toEqual([]);
  });

  it("reset restores all types", () => {
    let active = allTypesEnabled(types);
    for (const type of types) active = toggleType(active, type, false);
    active = allTypesEnabled(types);
    expect(filterItems(items, active)).toEqual(items);
  });
});
