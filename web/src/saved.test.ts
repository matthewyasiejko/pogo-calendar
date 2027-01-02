import { describe, expect, it } from "vitest";
import type { CalendarItem } from "../../src/normalize";
import {
  loadSavedIds,
  saveSavedIds,
  savedOnlyItems,
  toggleSavedIds,
} from "./saved";

const item = (id: string): CalendarItem => ({
  id,
  title: id,
  type: "event",
  timeKind: "local",
  start: "2027-01-01T10:00",
  end: "2027-01-01T11:00",
  sources: [{ name: "Test", url: "https://example.com" }],
});

describe("saved items", () => {
  it("saves and unsaves item ids", () => {
    const saved = toggleSavedIds(new Set(), ["one"]);
    expect(saved).toEqual(new Set(["one"]));
    expect(toggleSavedIds(saved, ["one"])).toEqual(new Set());
  });

  it("loads safe unique ids and falls back for bad stored data", () => {
    expect(
      loadSavedIds({
        getItem: () => JSON.stringify(["one", "one", 2, ""]),
      }),
    ).toEqual(new Set(["one"]));
    expect(loadSavedIds({ getItem: () => "not json" })).toEqual(new Set());
  });

  it("persists saved ids and tolerates unavailable storage", () => {
    let stored = "";
    saveSavedIds(
      { setItem: (_key, value) => (stored = value) },
      new Set(["one"]),
    );
    expect(JSON.parse(stored)).toEqual(["one"]);
    expect(() => saveSavedIds(null, new Set(["one"]))).not.toThrow();
  });

  it("filters to saved items", () => {
    expect(
      savedOnlyItems([item("one"), item("two")], new Set(["two"])),
    ).toEqual([item("two")]);
  });
});
