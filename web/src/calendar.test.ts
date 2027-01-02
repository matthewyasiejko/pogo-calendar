import { describe, expect, it } from "vitest";
import type { CalendarItem } from "../../src/normalize";
import { expandItemToDays, previewDayItems, sortDayItems } from "./calendar";

function item(overrides: Partial<CalendarItem>): CalendarItem {
  return {
    id: "test",
    title: "Test item",
    type: "event",
    timeKind: "local",
    start: "2026-03-10T10:00:00",
    end: "2026-03-10T11:00:00",
    sources: [{ name: "Test", url: "https://example.com" }],
    ...overrides,
  };
}

describe("expandItemToDays", () => {
  it("lists short items before long-running items", () => {
    const short = item({ id: "short", title: "Short" });
    const longRunning = item({
      id: "pass",
      title: "GO Pass",
      type: "go pass",
      start: "2026-03-10T10:00:00",
      end: "2026-03-18T10:00:00",
    });

    expect(sortDayItems([longRunning, short])).toEqual([short, longRunning]);
  });

  it("lists saved items first", () => {
    const first = item({ id: "first", title: "First" });
    const saved = item({ id: "saved", title: "Saved" });

    expect(sortDayItems([first, saved], new Set(["saved"]))).toEqual([
      saved,
      first,
    ]);
  });

  it("expands a one-day item", () => {
    expect(expandItemToDays(item({}))).toEqual(["2026-03-10"]);
  });

  describe("previewDayItems", () => {
    it("shows the first three items and reports the remainder", () => {
      const items = ["one", "two", "three", "four", "five"];

      expect(previewDayItems(items)).toEqual({
        visibleItems: ["one", "two", "three"],
        remainingCount: 2,
      });
    });

    it("does not report remaining items when all fit in the preview", () => {
      expect(previewDayItems(["one", "two"])).toEqual({
        visibleItems: ["one", "two"],
        remainingCount: 0,
      });
    });
  });

  it("expands a multi-day item", () => {
    expect(
      expandItemToDays(
        item({ start: "2026-03-10T10:00:00", end: "2026-03-12T11:00:00" }),
      ),
    ).toEqual(["2026-03-10", "2026-03-11", "2026-03-12"]);
  });

  it("includes days across a month boundary", () => {
    expect(
      expandItemToDays(
        item({ start: "2026-03-30T10:00:00", end: "2026-04-02T11:00:00" }),
      ),
    ).toEqual(["2026-03-30", "2026-03-31", "2026-04-01", "2026-04-02"]);
  });

  it("uses written dates for local items", () => {
    expect(
      expandItemToDays(
        item({
          timeKind: "local",
          start: "2026-03-10T23:30:00",
          end: "2026-03-11T00:30:00",
        }),
      ),
    ).toEqual(["2026-03-10", "2026-03-11"]);
  });

  it("uses US Eastern dates for fixed items near midnight", () => {
    expect(
      expandItemToDays(
        item({
          timeKind: "fixed",
          start: "2026-01-15T04:30:00Z",
          end: "2026-01-15T05:30:00Z",
        }),
      ),
    ).toEqual(["2026-01-14", "2026-01-15"]);
  });
});
