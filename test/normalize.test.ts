import { Temporal } from "@js-temporal/polyfill";
import { describe, expect, it } from "vitest";
import {
  normalizeItem,
  normalizeItems,
  overlapsCurrentOrNextMonth,
} from "../src/normalize";

const source = {
  name: "Leek Duck",
  url: "https://leekduck.com/events/example/",
};

describe("normalizer", () => {
  it("normalizes local items", () => {
    expect(
      normalizeItem({
        title: "Local event",
        type: "event",
        start: "2026-12-22T10:00",
        end: "2026-12-28T20:00",
        sources: [source],
      }),
    ).toMatchObject({
      title: "Local event",
      timeKind: "local",
      start: "2026-12-22T10:00:00",
      end: "2026-12-28T20:00:00",
    });
  });

  it("normalizes fixed items", () => {
    expect(
      normalizeItem({
        title: "Fixed event",
        type: "event",
        timeKind: "fixed",
        start: "2026-12-22T15:00:00Z",
        end: "2026-12-22T16:00:00Z",
        sources: [source],
      }).timeKind,
    ).toBe("fixed");
  });

  it("keeps items overlapping the current or next month", () => {
    const now = Temporal.Instant.from("2026-12-15T12:00:00Z");
    const items = normalizeItems(
      [
        {
          title: "December",
          type: "event",
          start: "2026-12-01T00:00",
          end: "2026-12-02T00:00",
          sources: [source],
        },
        {
          title: "January",
          type: "event",
          start: "2027-01-15T00:00",
          end: "2027-01-16T00:00",
          sources: [source],
        },
        {
          title: "February",
          type: "event",
          start: "2027-02-15T00:00",
          end: "2027-02-16T00:00",
          sources: [source],
        },
      ],
      now,
    );
    expect(items.map((item) => item.title)).toEqual(["December", "January"]);
  });

  it("uses US Eastern for fixed-item overlap", () => {
    const item = normalizeItem({
      title: "Fixed",
      type: "event",
      timeKind: "fixed",
      start: "2027-01-31T23:30:00Z",
      end: "2027-02-01T00:30:00Z",
      sources: [source],
    });
    expect(
      overlapsCurrentOrNextMonth(
        item,
        Temporal.Instant.from("2027-01-15T12:00:00Z"),
      ),
    ).toBe(true);
  });
});
